const request = require('supertest');
const app = require('../app');
const User = require('../models/user.models');
const db = require('./helpers/db');

const VALID = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'correct-horse-battery'
};

beforeAll(() => db.connect());
afterEach(() => db.clear());
afterAll(() => db.close());

const register = (body = VALID) => request(app).post('/api/v1/auth/register').send(body);
const login = (body) => request(app).post('/api/v1/auth/login').send(body);

function tokenCookie(res) {
    const cookies = res.headers['set-cookie'] || [];
    return cookies.find((cookie) => cookie.startsWith('token='));
}

describe('POST /api/v1/auth/register', () => {
    it('creates a user and signs them in', async () => {
        const res = await register();

        expect(res.status).toBe(201);
        expect(res.body.user).toMatchObject({ name: VALID.name, email: VALID.email });
        expect(res.body.token).toEqual(expect.any(String));
        expect(tokenCookie(res)).toMatch(/HttpOnly/i);
    });

    it('never returns the password hash', async () => {
        const res = await register();
        expect(res.body.user.password).toBeUndefined();
        expect(JSON.stringify(res.body)).not.toContain(VALID.password);
    });

    it('stores the password hashed', async () => {
        await register();
        const user = await User.findOne({ email: VALID.email }).select('+password');

        expect(user.password).not.toBe(VALID.password);
        expect(user.password).toMatch(/^\$2[aby]\$/);
    });

    it('lowercases and trims the email', async () => {
        const res = await register({ ...VALID, email: '  ADA@Example.COM ' });
        expect(res.body.user.email).toBe('ada@example.com');
    });

    it('rejects a duplicate email', async () => {
        await register();
        const res = await register();

        expect(res.status).toBe(409);
        expect(res.body.error).toMatch(/already registered/i);
    });

    it('rejects missing fields', async () => {
        const res = await register({ email: 'a@b.com' });
        expect(res.status).toBe(400);
    });

    it('rejects a malformed email', async () => {
        const res = await register({ ...VALID, email: 'not-an-email' });
        expect(res.status).toBe(400);
    });

    it('rejects a short password', async () => {
        const res = await register({ ...VALID, password: 'short' });
        expect(res.status).toBe(400);
        expect(res.body.error).toMatch(/at least 8/i);
    });
});

describe('POST /api/v1/auth/login', () => {
    beforeEach(() => register());

    it('signs in with valid credentials', async () => {
        const res = await login({ email: VALID.email, password: VALID.password });

        expect(res.status).toBe(200);
        expect(res.body.user.email).toBe(VALID.email);
        expect(tokenCookie(res)).toBeDefined();
    });

    it('accepts a differently cased email', async () => {
        const res = await login({ email: 'ADA@EXAMPLE.COM', password: VALID.password });
        expect(res.status).toBe(200);
    });

    it('records lastLogin', async () => {
        await login({ email: VALID.email, password: VALID.password });

        const user = await User.findOne({ email: VALID.email });
        expect(user.lastLogin).toBeInstanceOf(Date);
    });

    it('rejects a wrong password', async () => {
        const res = await login({ email: VALID.email, password: 'wrong-password' });
        expect(res.status).toBe(401);
    });

    it('gives the same error for unknown email and wrong password', async () => {
        const unknown = await login({ email: 'nobody@example.com', password: VALID.password });
        const wrong = await login({ email: VALID.email, password: 'wrong-password' });

        expect(unknown.status).toBe(wrong.status);
        expect(unknown.body.error).toBe(wrong.body.error);
    });

    it('rejects missing credentials', async () => {
        const res = await login({ email: VALID.email });
        expect(res.status).toBe(400);
    });
});

describe('GET /api/v1/auth/profile', () => {
    it('authenticates via the httpOnly cookie', async () => {
        const signup = await register();
        const res = await request(app)
            .get('/api/v1/auth/profile')
            .set('Cookie', tokenCookie(signup));

        expect(res.status).toBe(200);
        expect(res.body.email).toBe(VALID.email);
    });

    it('authenticates via the Bearer header', async () => {
        const signup = await register();
        const res = await request(app)
            .get('/api/v1/auth/profile')
            .set('Authorization', `Bearer ${signup.body.token}`);

        expect(res.status).toBe(200);
    });

    it('401s with no credentials', async () => {
        const res = await request(app).get('/api/v1/auth/profile');
        expect(res.status).toBe(401);
    });

    it('401s with a malformed token', async () => {
        const res = await request(app)
            .get('/api/v1/auth/profile')
            .set('Authorization', 'Bearer not.a.jwt');

        expect(res.status).toBe(401);
    });
});

describe('DELETE /api/v1/auth/logout', () => {
    it('clears the token cookie', async () => {
        const res = await request(app).delete('/api/v1/auth/logout');

        expect(res.status).toBe(200);
        expect(tokenCookie(res)).toMatch(/token=;/);
    });
});
