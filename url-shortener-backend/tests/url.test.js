const request = require('supertest');
const app = require('../app');
const Url = require('../models/url.models');
const db = require('./helpers/db');

beforeAll(() => db.connect());
afterEach(() => db.clear());
afterAll(() => db.close());

function createUrl(body) {
    return request(app).post('/api/v1/urls/createurl').send(body);
}

describe('POST /api/v1/urls/createurl', () => {
    it('creates a short link', async () => {
        const res = await createUrl({ originalUrl: 'https://example.com/hello' });

        expect(res.status).toBe(201);
        expect(res.body.shortCode).toEqual(expect.any(String));
        expect(res.body.shortUrl).toBe(`http://localhost:5001/${res.body.shortCode}`);
        expect(res.body.duplicate).toBe(false);
    });

    it('honours a custom alias', async () => {
        const res = await createUrl({
            originalUrl: 'https://example.com/hello',
            customAlias: 'my-link'
        });

        expect(res.status).toBe(201);
        expect(res.body.shortCode).toBe('my-link');
    });

    it('rejects a duplicate alias', async () => {
        await createUrl({ originalUrl: 'https://a.com', customAlias: 'taken' });
        const res = await createUrl({ originalUrl: 'https://b.com', customAlias: 'taken' });

        expect(res.status).toBe(409);
        expect(res.body.error).toMatch(/already exist/i);
    });

    it('rejects a malformed alias', async () => {
        const res = await createUrl({ originalUrl: 'https://a.com', customAlias: 'no spaces!' });
        expect(res.status).toBe(400);
    });

    it('rejects a reserved alias', async () => {
        const res = await createUrl({ originalUrl: 'https://a.com', customAlias: 'login' });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/reserved/i);
    });

    it('rejects a non-http protocol', async () => {
        const res = await createUrl({ originalUrl: 'javascript:alert(1)' });
        expect(res.status).toBe(400);
    });

    it('rejects an invalid expiry date', async () => {
        const res = await createUrl({ originalUrl: 'https://a.com', expiryDate: 'not-a-date' });
        expect(res.status).toBe(400);
    });
});

describe('deduplication', () => {
    it('returns the existing code for the same URL', async () => {
        const first = await createUrl({ originalUrl: 'https://example.com/page' });
        const second = await createUrl({ originalUrl: 'https://example.com/page' });

        expect(second.body.shortCode).toBe(first.body.shortCode);
        expect(second.body.duplicate).toBe(true);
        expect(await Url.countDocuments()).toBe(1);
    });

    it('deduplicates URLs that differ only cosmetically', async () => {
        const first = await createUrl({ originalUrl: 'https://example.com/page' });
        const second = await createUrl({ originalUrl: 'HTTPS://Example.com:443/page/' });

        expect(second.body.shortCode).toBe(first.body.shortCode);
        expect(await Url.countDocuments()).toBe(1);
    });

    it('does not deduplicate genuinely different URLs', async () => {
        const first = await createUrl({ originalUrl: 'https://example.com/a' });
        const second = await createUrl({ originalUrl: 'https://example.com/b' });

        expect(second.body.shortCode).not.toBe(first.body.shortCode);
        expect(await Url.countDocuments()).toBe(2);
    });

    it('does not reuse a link when a custom alias is requested', async () => {
        const first = await createUrl({ originalUrl: 'https://example.com/page' });
        const second = await createUrl({
            originalUrl: 'https://example.com/page',
            customAlias: 'branded'
        });

        expect(second.body.shortCode).toBe('branded');
        expect(second.body.shortCode).not.toBe(first.body.shortCode);
    });

    it('does not reuse an expired link', async () => {
        await Url.create({
            originalUrl: 'https://example.com/old',
            normalizedUrl: 'https://example.com/old',
            shortCode: 'expired1',
            expiryDate: new Date(Date.now() - 1000)
        });

        const res = await createUrl({ originalUrl: 'https://example.com/old' });

        expect(res.body.shortCode).not.toBe('expired1');
        expect(res.body.duplicate).toBe(false);
    });
});

describe('GET /:shortCode', () => {
    it('redirects to the original URL', async () => {
        const { body } = await createUrl({ originalUrl: 'https://example.com/target' });
        const res = await request(app).get(`/${body.shortCode}`);

        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('https://example.com/target');
    });

    it('increments the click counter', async () => {
        const { body } = await createUrl({ originalUrl: 'https://example.com/target' });

        await request(app).get(`/${body.shortCode}`);
        await request(app).get(`/${body.shortCode}`);

        const url = await Url.findOne({ shortCode: body.shortCode });
        expect(url.clicks).toBe(2);
        expect(url.lastAccessed).toBeInstanceOf(Date);
    });

    it('404s for an unknown code', async () => {
        const res = await request(app).get('/doesnotexist');
        expect(res.status).toBe(404);
    });

    it('410s for an expired link', async () => {
        await Url.create({
            originalUrl: 'https://example.com/gone',
            normalizedUrl: 'https://example.com/gone',
            shortCode: 'gone123',
            expiryDate: new Date(Date.now() - 1000)
        });

        const res = await request(app).get('/gone123');
        expect(res.status).toBe(410);
    });

    it('does not count a click on an expired link', async () => {
        await Url.create({
            originalUrl: 'https://example.com/gone',
            normalizedUrl: 'https://example.com/gone',
            shortCode: 'gone456',
            expiryDate: new Date(Date.now() - 1000)
        });

        await request(app).get('/gone456');

        const url = await Url.findOne({ shortCode: 'gone456' });
        expect(url.clicks).toBe(0);
    });
});

describe('GET /api/v1/urls/qr/:shortCode', () => {
    it('returns a PNG data URL', async () => {
        const { body } = await createUrl({ originalUrl: 'https://example.com/qr' });
        const res = await request(app).get(`/api/v1/urls/qr/${body.shortCode}`);

        expect(res.status).toBe(200);
        expect(res.body.dataUrl).toMatch(/^data:image\/png;base64,/);
        expect(res.body.shortUrl).toBe(`http://localhost:5001/${body.shortCode}`);
    });

    it('returns a downloadable PNG buffer', async () => {
        const { body } = await createUrl({ originalUrl: 'https://example.com/qr' });
        const res = await request(app).get(`/api/v1/urls/qr/${body.shortCode}?format=png`);

        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/image\/png/);
        expect(res.headers['content-disposition']).toContain(`${body.shortCode}-qr.png`);
        // PNG magic number.
        expect(res.body.slice(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
    });

    it('404s for an unknown code', async () => {
        const res = await request(app).get('/api/v1/urls/qr/nope');
        expect(res.status).toBe(404);
    });
});

describe('GET /api/v1/urls/geturl', () => {
    beforeEach(async () => {
        await Url.create([
            { originalUrl: 'https://alpha.com', normalizedUrl: 'https://alpha.com', shortCode: 'aaa111' },
            { originalUrl: 'https://beta.com', normalizedUrl: 'https://beta.com', shortCode: 'bbb222' },
            {
                originalUrl: 'https://gamma.com',
                normalizedUrl: 'https://gamma.com',
                shortCode: 'ccc333',
                expiryDate: new Date(Date.now() - 1000)
            }
        ]);
    });

    it('lists links with pagination metadata', async () => {
        const res = await request(app).get('/api/v1/urls/geturl?page=1&limit=2');

        expect(res.status).toBe(200);
        expect(res.body.urls).toHaveLength(2);
        expect(res.body.total).toBe(3);
        expect(res.body.totalPages).toBe(2);
        expect(res.body.currentPage).toBe(1);
    });

    it('filters by search term', async () => {
        const res = await request(app).get('/api/v1/urls/geturl?search=beta');

        expect(res.body.total).toBe(1);
        expect(res.body.urls[0].shortCode).toBe('bbb222');
    });

    it('filters by expired status', async () => {
        const res = await request(app).get('/api/v1/urls/geturl?status=expired');

        expect(res.body.total).toBe(1);
        expect(res.body.urls[0].shortCode).toBe('ccc333');
    });

    it('combines search and status without clobbering either', async () => {
        const res = await request(app).get('/api/v1/urls/geturl?search=alpha&status=active');

        expect(res.body.total).toBe(1);
        expect(res.body.urls[0].shortCode).toBe('aaa111');
    });

    it('treats a search term as a literal, not a regex', async () => {
        const res = await request(app).get('/api/v1/urls/geturl?search=.*');
        expect(res.body.total).toBe(0);
    });
});

describe('PATCH and DELETE', () => {
    it('updates the destination and its normalized form', async () => {
        const { body } = await createUrl({ originalUrl: 'https://example.com/before' });
        const created = await Url.findOne({ shortCode: body.shortCode });

        const res = await request(app)
            .patch(`/api/v1/urls/update/${created._id}`)
            .send({ originalUrl: 'https://example.com/after/' });

        expect(res.status).toBe(200);
        expect(res.body.originalUrl).toBe('https://example.com/after/');

        const updated = await Url.findById(created._id);
        expect(updated.normalizedUrl).toBe('https://example.com/after');
    });

    it('rejects an update to an invalid URL', async () => {
        const { body } = await createUrl({ originalUrl: 'https://example.com/before' });
        const created = await Url.findOne({ shortCode: body.shortCode });

        const res = await request(app)
            .patch(`/api/v1/urls/update/${created._id}`)
            .send({ originalUrl: 'javascript:alert(1)' });

        expect(res.status).toBe(400);
    });

    it('deletes a link', async () => {
        const { body } = await createUrl({ originalUrl: 'https://example.com/bye' });
        const created = await Url.findOne({ shortCode: body.shortCode });

        const res = await request(app).delete(`/api/v1/urls/delete/${created._id}`);

        expect(res.status).toBe(200);
        expect(await Url.countDocuments()).toBe(0);
    });
});
