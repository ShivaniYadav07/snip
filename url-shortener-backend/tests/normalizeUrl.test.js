const { normalizeUrl } = require('../lib/normalizeUrl');

describe('normalizeUrl', () => {
    it('canonicalises scheme and host casing', () => {
        expect(normalizeUrl('HTTPS://Example.COM/Path')).toBe('https://example.com/Path');
    });

    it('drops the default port', () => {
        expect(normalizeUrl('https://example.com:443/a')).toBe('https://example.com/a');
        expect(normalizeUrl('http://example.com:80/a')).toBe('http://example.com/a');
    });

    it('keeps a non-default port', () => {
        expect(normalizeUrl('https://example.com:8443/a')).toBe('https://example.com:8443/a');
    });

    it('strips a trailing slash', () => {
        expect(normalizeUrl('https://example.com/')).toBe('https://example.com');
        expect(normalizeUrl('https://example.com/docs/')).toBe('https://example.com/docs');
    });

    it('assumes https for a bare host', () => {
        expect(normalizeUrl('example.com/x')).toBe('https://example.com/x');
    });

    it('preserves the query string and fragment', () => {
        expect(normalizeUrl('https://example.com/a?b=1#top')).toBe('https://example.com/a?b=1#top');
    });

    it('treats paths as case sensitive', () => {
        expect(normalizeUrl('https://example.com/A')).not.toBe(normalizeUrl('https://example.com/a'));
    });

    it('rejects non-http protocols', () => {
        expect(normalizeUrl('javascript:alert(1)')).toBeNull();
        expect(normalizeUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
        expect(normalizeUrl('ftp://example.com/file')).toBeNull();
    });

    it('rejects empty and malformed input', () => {
        expect(normalizeUrl('')).toBeNull();
        expect(normalizeUrl('   ')).toBeNull();
        expect(normalizeUrl(null)).toBeNull();
        expect(normalizeUrl('https://')).toBeNull();
    });
});
