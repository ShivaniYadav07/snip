const rateLimit = require('express-rate-limit');
const RedisStore = require('rate-limit-redis').default || require('rate-limit-redis');
const { client, isReady } = require('../config/redis');

// Shared counters across processes when Redis is up; per-process memory otherwise.
function store(prefix) {
    if (!client || !isReady()) return undefined;
    return new RedisStore({
        prefix: `rl:${prefix}:`,
        sendCommand: (...args) => client.call(...args)
    });
}

function makeLimiter({ name, windowMs, max, message, skipSuccessfulRequests = false }) {
    return rateLimit({
        windowMs,
        max,
        skipSuccessfulRequests,
        standardHeaders: true,
        legacyHeaders: false,
        // Disabled during tests so suites don't trip over each other's counters.
        skip: () => process.env.RATE_LIMIT_DISABLED === 'true',
        store: store(name),
        handler: (req, res) => res.status(429).json({ error: message })
    });
}

// Broad backstop for the whole API surface.
const apiLimiter = makeLimiter({
    name: 'api',
    windowMs: 15 * 60 * 1000,
    max: 300,
    message: 'Too many requests. Please slow down and try again shortly.'
});

// Brute-force protection. Only failed attempts count, so a user who logs in
// successfully is never penalised.
const authLimiter = makeLimiter({
    name: 'auth',
    windowMs: 15 * 60 * 1000,
    max: 10,
    skipSuccessfulRequests: true,
    message: 'Too many login attempts. Please try again in 15 minutes.'
});

// Stops someone from scripting thousands of links.
const createUrlLimiter = makeLimiter({
    name: 'create',
    windowMs: 60 * 60 * 1000,
    max: 30,
    message: 'You have created too many links in the past hour. Please try again later.'
});

// Redirects are the hot path — generous, but still bounded.
const redirectLimiter = makeLimiter({
    name: 'redirect',
    windowMs: 60 * 1000,
    max: 120,
    message: 'Too many redirects from this address. Please slow down.'
});

module.exports = { apiLimiter, authLimiter, createUrlLimiter, redirectLimiter };
