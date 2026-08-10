// Loaded before any test module is required, so config/* sees these values.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-do-not-use-in-production';
process.env.REDIS_ENABLED = 'false';
process.env.RATE_LIMIT_DISABLED = 'true';
process.env.PUBLIC_BASE_URL = 'http://localhost:5001';
