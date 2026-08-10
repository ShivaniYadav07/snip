const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const urlRoutes = require('./routes/urlRoutes');
const userRoutes = require('./routes/userRoutes');
const { RedirectUrl } = require('./controllers/url.controllers');
const { apiLimiter, redirectLimiter } = require('./middleware/rateLimit');
const { corsOptions, allowedOrigins } = require('./config/cors');

const app = express();

// Trust the proxy so rate limiting keys on the real client IP behind a load
// balancer instead of lumping everyone under one address.
app.set('trust proxy', 1);

app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOptions));

app.get('/', (req, res) => {
    res.send("Hello Shivani")
});

// Doubles as a deployment sanity check: hit this first when the frontend
// cannot talk to the API, it shows exactly which origins are allowed.
app.get('/healthz', (req, res) => {
    const { isReady } = require('./config/redis');
    res.json({
        status: 'ok',
        env: process.env.NODE_ENV || 'development',
        redis: isReady() ? 'connected' : 'disabled',
        allowedOrigins,
        publicBaseUrl: process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get('host')}`
    });
});

app.use('/api/v1', apiLimiter);
app.use('/api/v1/auth', userRoutes);
app.use('/api/v1/urls', urlRoutes);

// Catch-all short code redirect. Must stay last so it never shadows a real route.
app.get('/:shortCode', redirectLimiter, RedirectUrl);

app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Express 5 forwards rejected async handlers here, so controllers can throw.
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({
        error: process.env.NODE_ENV === 'production'
            ? 'Something went wrong on our side'
            : err.message
    });
});

module.exports = app;
