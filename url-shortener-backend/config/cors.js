// Allowed browser origins. Set CORS_ORIGIN on Render to the deployed frontend
// URL; multiple origins can be given as a comma-separated list, which is what
// you want while the old localhost setup and the Vercel deployment coexist.
//
//   CORS_ORIGIN=https://your-app.vercel.app,http://localhost:3000
function parseOrigins(raw) {
    return String(raw || '')
        .split(',')
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter(Boolean);
}

const allowedOrigins = parseOrigins(
    process.env.CORS_ORIGIN || 'http://localhost:3000'
);

// Vercel gives every branch and pull request its own *.vercel.app hostname.
// Opt in explicitly — this is deliberately off by default, because the API
// accepts credentials and anyone can deploy to vercel.app.
const allowPreviews = process.env.CORS_ALLOW_VERCEL_PREVIEWS === 'true';
const PREVIEW_PATTERN = /^https:\/\/[a-z0-9-]+\.vercel\.app$/i;

function isAllowed(origin) {
    const normalized = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(normalized)) return true;
    return allowPreviews && PREVIEW_PATTERN.test(normalized);
}

const corsOptions = {
    origin(origin, callback) {
        // No Origin header means a non-browser client (curl, health checks,
        // server-to-server) — CORS does not apply to those.
        if (!origin) return callback(null, true);

        // Returning false omits the CORS headers so the browser blocks the
        // response, rather than throwing a 500 out of the middleware.
        callback(null, isAllowed(origin));
    },
    credentials: true
};

module.exports = { corsOptions, allowedOrigins, isAllowed, parseOrigins };
