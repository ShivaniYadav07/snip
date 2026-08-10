const { parseOrigins } = require('../config/cors');

// cors.js and cookieOpetion.js read process.env at require time, so each case
// resets the module registry after setting the environment it wants.
function loadCors(env = {}) {
    jest.resetModules();
    const saved = { ...process.env };
    Object.assign(process.env, env);
    const mod = require('../config/cors');
    process.env = saved;
    return mod;
}

function loadCookieOptions(env = {}) {
    jest.resetModules();
    const saved = { ...process.env };
    Object.assign(process.env, env);
    const options = require('../config/cookieOpetion');
    process.env = saved;
    return options;
}

describe('parseOrigins', () => {
    it('splits a comma-separated list and trims whitespace', () => {
        expect(parseOrigins('https://a.com, https://b.com')).toEqual([
            'https://a.com',
            'https://b.com'
        ]);
    });

    it('strips trailing slashes, which Origin headers never carry', () => {
        expect(parseOrigins('https://a.com/')).toEqual(['https://a.com']);
    });

    it('ignores empty entries', () => {
        expect(parseOrigins('https://a.com,,  ,')).toEqual(['https://a.com']);
        expect(parseOrigins('')).toEqual([]);
        expect(parseOrigins(undefined)).toEqual([]);
    });
});

describe('CORS origin allowlist', () => {
    it('defaults to localhost when unset', () => {
        const { isAllowed } = loadCors({ CORS_ORIGIN: '' });

        expect(isAllowed('http://localhost:3000')).toBe(true);
        expect(isAllowed('https://evil.com')).toBe(false);
    });

    it('allows every origin in the list', () => {
        const { isAllowed } = loadCors({
            CORS_ORIGIN: 'https://snip.vercel.app,http://localhost:3000'
        });

        expect(isAllowed('https://snip.vercel.app')).toBe(true);
        expect(isAllowed('http://localhost:3000')).toBe(true);
        expect(isAllowed('https://someone-else.vercel.app')).toBe(false);
    });

    it('rejects preview deployments unless explicitly enabled', () => {
        const { isAllowed } = loadCors({
            CORS_ORIGIN: 'https://snip.vercel.app',
            CORS_ALLOW_VERCEL_PREVIEWS: 'false'
        });

        expect(isAllowed('https://snip-git-feature.vercel.app')).toBe(false);
    });

    it('allows preview deployments when opted in', () => {
        const { isAllowed } = loadCors({
            CORS_ORIGIN: 'https://snip.vercel.app',
            CORS_ALLOW_VERCEL_PREVIEWS: 'true'
        });

        expect(isAllowed('https://snip-git-feature.vercel.app')).toBe(true);
        // Still scoped to vercel.app, and not to a lookalike host.
        expect(isAllowed('https://evil.com')).toBe(false);
        expect(isAllowed('https://vercel.app.evil.com')).toBe(false);
    });
});

describe('cookie options', () => {
    it('uses lax and non-secure cookies for local http development', () => {
        const options = loadCookieOptions({
            NODE_ENV: 'development',
            COOKIE_CROSS_SITE: ''
        });

        expect(options.sameSite).toBe('lax');
        expect(options.secure).toBe(false);
    });

    it('uses SameSite=None and Secure in production, so Vercel to Render works', () => {
        const options = loadCookieOptions({
            NODE_ENV: 'production',
            COOKIE_CROSS_SITE: ''
        });

        expect(options.sameSite).toBe('none');
        expect(options.secure).toBe(true);
    });

    it('is always httpOnly', () => {
        expect(loadCookieOptions({ NODE_ENV: 'production' }).httpOnly).toBe(true);
        expect(loadCookieOptions({ NODE_ENV: 'development' }).httpOnly).toBe(true);
    });

    it('expires in step with the 1 day JWT', () => {
        expect(loadCookieOptions().maxAge).toBe(24 * 60 * 60 * 1000);
    });
});
