const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

/**
 * Produces a canonical form of a URL so that links which differ only in
 * cosmetic ways (scheme case, default port, trailing slash) deduplicate to a
 * single short code. Returns null when the input is not a usable http(s) URL —
 * which also keeps javascript:/data: payloads out of the redirector.
 */
function normalizeUrl(input) {
    const trimmed = String(input ?? '').trim();
    if (!trimmed) return null;

    // Bare "example.com/x" is a common paste; assume https.
    const candidate = /^[a-z][a-z0-9+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;

    let url;
    try {
        url = new URL(candidate);
    } catch {
        return null;
    }

    if (!ALLOWED_PROTOCOLS.has(url.protocol.toLowerCase())) return null;
    if (!url.hostname) return null;

    // The URL constructor already lowercases the protocol and host and drops
    // the port when it is the protocol default.
    const path = url.pathname === '/' ? '' : url.pathname.replace(/\/$/, '');

    return `${url.protocol}//${url.host}${path}${url.search}${url.hash}`;
}

module.exports = { normalizeUrl, ALLOWED_PROTOCOLS };
