const jwt = require('jsonwebtoken');

// Login sets an httpOnly cookie, so that is the primary source. The Bearer
// header stays supported for API clients and curl.
function readToken(req) {
    if (req.cookies?.token) return req.cookies.token;

    const authHeader = req.headers['authorization'];
    if (!authHeader) return null;

    const [scheme, value] = authHeader.split(' ');
    if (!value || scheme.toLowerCase() !== 'bearer') return null;

    return value;
}

function authMiddleware(req, res, next) {
    const token = readToken(req);

    if (!token) {
        return res.status(401).json({ error: 'Authentication required' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.userId = decoded.userId;
        next();
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

// Attaches the user when a valid token is present, but never blocks the request.
// Used by routes that work for both signed-in and anonymous visitors.
function optionalAuth(req, res, next) {
    const token = readToken(req);
    if (!token) return next();

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        req.userId = decoded.userId;
    } catch {
        // An invalid token is treated as "not signed in" rather than an error.
    }

    next();
}

module.exports = authMiddleware;
module.exports.authMiddleware = authMiddleware;
module.exports.optionalAuth = optionalAuth;
