const isProduction = process.env.NODE_ENV === 'production';

// The frontend (Vercel) and the API (Render) are on different registrable
// domains, so the auth cookie is a cross-site cookie. Browsers only send those
// when SameSite=None, and SameSite=None is ignored unless Secure is also set.
// Locally both run on http://localhost, where Secure would break the cookie
// entirely — hence the switch.
const crossSite = process.env.COOKIE_CROSS_SITE
  ? process.env.COOKIE_CROSS_SITE === 'true'
  : isProduction;

const cookieOptions = {
  httpOnly: true,
  secure: crossSite || isProduction,
  sameSite: crossSite ? 'none' : 'lax',
  // Kept in step with the JWT's own 1-day expiry, so the cookie and the token
  // stop being valid at the same moment.
  maxAge: 24 * 60 * 60 * 1000,
  path: '/'
};

module.exports = cookieOptions;
