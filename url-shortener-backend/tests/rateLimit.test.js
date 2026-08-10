const request = require('supertest');
const app = require('../app');
const db = require('./helpers/db');

// Every other suite runs with limiting off; this one turns it back on.
beforeAll(async () => {
    await db.connect();
    process.env.RATE_LIMIT_DISABLED = 'false';
});

afterEach(() => db.clear());

afterAll(async () => {
    process.env.RATE_LIMIT_DISABLED = 'true';
    await db.close();
});

describe('auth rate limiting', () => {
    it('blocks after 10 failed login attempts', async () => {
        const attempt = () => request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'nobody@example.com', password: 'wrong-password' });

        const statuses = [];
        for (let i = 0; i < 12; i += 1) {
            const res = await attempt();
            statuses.push(res.status);
        }

        // First 10 are ordinary auth failures, the rest are throttled.
        expect(statuses.slice(0, 10).every((status) => status === 401)).toBe(true);
        expect(statuses[10]).toBe(429);
        expect(statuses[11]).toBe(429);
    });

    it('sets standard rate limit headers', async () => {
        const res = await request(app)
            .post('/api/v1/urls/createurl')
            .send({ originalUrl: 'https://example.com/rate' });

        expect(res.headers['ratelimit-limit']).toBeDefined();
        expect(res.headers['ratelimit-remaining']).toBeDefined();
    });

    it('returns a JSON error body when throttled', async () => {
        const attempt = () => request(app)
            .post('/api/v1/auth/login')
            .send({ email: 'other@example.com', password: 'wrong-password' });

        let last;
        for (let i = 0; i < 12; i += 1) last = await attempt();

        expect(last.status).toBe(429);
        expect(last.body.error).toMatch(/too many/i);
    });
});
