const Redis = require('ioredis');

// Redis is treated as an optional dependency: if it is unreachable the app keeps
// serving requests, it just loses caching and falls back to in-memory rate limits.
let client = null;
let ready = false;

if (process.env.REDIS_ENABLED !== 'false') {
    client = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        // Give up reconnecting after ~10 tries. On a host with no Redis (a
        // free Render instance, say) endless retries would just spam the logs;
        // the app is designed to run without a cache.
        retryStrategy: (times) => (times > 10 ? null : Math.min(times * 500, 5000))
    });

    client.on('ready', () => {
        ready = true;
        console.log('Redis connected');
    });

    client.on('end', () => {
        ready = false;
    });

    let warned = false;
    client.on('error', (err) => {
        ready = false;
        if (!warned) {
            warned = true;
            console.warn(`Redis unavailable (${err.message}) — running without cache`);
        }
    });

    client.connect().catch(() => {
        // handled by the 'error' listener above
    });
}

function isReady() {
    return Boolean(client) && ready;
}

async function cacheGet(key) {
    if (!isReady()) return null;
    try {
        const raw = await client.get(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

async function cacheSet(key, value, ttlSeconds = 3600) {
    if (!isReady()) return;
    try {
        await client.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    } catch {
        // cache writes are best-effort
    }
}

async function cacheDel(...keys) {
    if (!isReady() || keys.length === 0) return;
    try {
        await client.del(...keys);
    } catch {
        // cache deletes are best-effort
    }
}

async function disconnect() {
    if (!client) return;
    try {
        await client.quit();
    } catch {
        client.disconnect();
    }
}

const keys = {
    shortCode: (code) => `url:code:${code}`,
    qr: (code) => `url:qr:${code}`
};

module.exports = { client, isReady, cacheGet, cacheSet, cacheDel, disconnect, keys };
