const crypto = require('crypto');
const QRCode = require('qrcode');
const Url = require("../models/url.models");
const { normalizeUrl } = require("../lib/normalizeUrl");
const { cacheGet, cacheSet, cacheDel, keys } = require("../config/redis");

const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

// Aliases that would collide with a real page on the frontend and be unreachable.
const RESERVED_ALIASES = new Set([
    'api', 'login', 'signup', 'logout', 'profile', 'admin', 'dashboard',
    'favicon.ico', 'robots.txt', 'sitemap.xml', 'manifest.json'
]);

const CODE_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function publicBaseUrl(req) {
    const configured = process.env.PUBLIC_BASE_URL;
    if (configured) return configured.replace(/\/$/, '');

    const proto = req.headers['x-forwarded-proto'] || req.protocol;
    return `${proto}://${req.get('host')}`;
}

function randomCode(length = 7) {
    const bytes = crypto.randomBytes(length);
    let code = '';
    for (let i = 0; i < length; i += 1) {
        code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    return code;
}

// Math.random() codes collide often enough to matter; retry against the unique index.
async function generateUniqueCode(attempts = 5) {
    for (let i = 0; i < attempts; i += 1) {
        const code = randomCode();
        const taken = await Url.exists({ shortCode: code });
        if (!taken) return code;
    }
    throw new Error('Could not generate a unique short code, please retry');
}

function isExpired(url) {
    return Boolean(url.expiryDate) && new Date() > new Date(url.expiryDate);
}

async function CreateUrl(req, res) {
    const { originalUrl, customAlias, expiryDate } = req.body;

    const normalizedUrl = normalizeUrl(originalUrl);
    if (!normalizedUrl) {
        return res.status(400).json({ error: 'Please provide a valid http(s) URL' });
    }

    if (expiryDate && Number.isNaN(new Date(expiryDate).getTime())) {
        return res.status(400).json({ error: 'Expiry date is not a valid date' });
    }

    const alias = customAlias ? String(customAlias).trim() : '';

    if (alias) {
        if (!ALIAS_PATTERN.test(alias)) {
            return res.status(400).json({
                error: 'Alias must be 3-32 characters, using only letters, numbers, hyphens or underscores'
            });
        }
        if (RESERVED_ALIASES.has(alias.toLowerCase())) {
            return res.status(400).json({ error: 'That alias is reserved, please pick another' });
        }
    }

    // Deduplication: an identical link from the same creator, with no alias or
    // expiry requested, reuses the existing short code instead of creating a
    // duplicate row. A custom alias or an expiry always means a distinct link.
    if (!alias && !expiryDate) {
        const existing = await Url.findOne({
            normalizedUrl,
            createdBy: req.userId ?? null,
            $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }]
        }).sort({ createdAt: 1 });

        if (existing) {
            return res.json({
                shortCode: existing.shortCode,
                shortUrl: `${publicBaseUrl(req)}/${existing.shortCode}`,
                duplicate: true
            });
        }
    }

    let shortCode;
    if (alias) {
        const taken = await Url.exists({ shortCode: alias });
        if (taken) {
            return res.status(409).json({ error: 'Alias already exist' });
        }
        shortCode = alias;
    } else {
        shortCode = await generateUniqueCode();
    }

    const newUrl = new Url({
        originalUrl,
        normalizedUrl,
        shortCode,
        expiryDate,
        createdBy: req.userId
    });

    try {
        await newUrl.save();
    } catch (err) {
        // Lost a race against a concurrent insert on the unique index.
        if (err.code === 11000) {
            return res.status(409).json({ error: 'Alias already exist' });
        }
        throw err;
    }

    res.status(201).json({
        shortCode,
        shortUrl: `${publicBaseUrl(req)}/${shortCode}`,
        duplicate: false
    });
}

async function SearchUrl(req, res) {
    const { search, status, page = 1, limit = 5 } = req.query;

    const filter = { createdBy: req.userId ?? null };
    const conditions = [];

    if (search) {
        // Escape regex metacharacters so a search for "a.b" isn't a wildcard.
        const safe = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        conditions.push({
            $or: [
                { originalUrl: { $regex: safe, $options: 'i' } },
                { shortCode: { $regex: safe, $options: 'i' } }
            ]
        });
    }

    if (status === 'expired') {
        conditions.push({ expiryDate: { $lt: new Date() } });
    } else if (status === 'active') {
        conditions.push({
            $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }]
        });
    }

    // $and keeps the search and status clauses from overwriting each other's $or.
    if (conditions.length) filter.$and = conditions;

    const pageSize = Math.min(Math.max(Number(limit) || 5, 1), 100);
    const currentPage = Math.max(Number(page) || 1, 1);
    const skip = (currentPage - 1) * pageSize;

    const [urls, total] = await Promise.all([
        Url.find(filter).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
        Url.countDocuments(filter)
    ]);

    res.json({
        urls,
        total,
        currentPage,
        totalPages: Math.max(Math.ceil(total / pageSize), 1)
    });
}

async function Deleteurl(req, res) {
    const { id } = req.params;

    const deletedUrl = await Url.findByIdAndDelete(id);

    if (!deletedUrl) {
        return res.status(404).json({ error: 'URL Not Found' });
    }

    await cacheDel(keys.shortCode(deletedUrl.shortCode), keys.qr(deletedUrl.shortCode));

    res.json({ message: 'URL Deleted' });
}

async function Updateurl(req, res) {
    const { id } = req.params;
    const { originalUrl, expiryDate } = req.body;

    const update = {};

    if (originalUrl !== undefined) {
        const normalizedUrl = normalizeUrl(originalUrl);
        if (!normalizedUrl) {
            return res.status(400).json({ error: 'Please provide a valid http(s) URL' });
        }
        update.originalUrl = originalUrl;
        update.normalizedUrl = normalizedUrl;
    }

    if (expiryDate !== undefined) {
        if (expiryDate && Number.isNaN(new Date(expiryDate).getTime())) {
            return res.status(400).json({ error: 'Expiry date is not a valid date' });
        }
        update.expiryDate = expiryDate || null;
    }

    const updatedUrl = await Url.findByIdAndUpdate(id, update, { returnDocument: 'after' });

    if (!updatedUrl) {
        return res.status(404).json({ error: 'URL Not Found' });
    }

    // The cached destination is now stale.
    await cacheDel(keys.shortCode(updatedUrl.shortCode), keys.qr(updatedUrl.shortCode));

    res.json(updatedUrl);
}

async function GetQrCode(req, res) {
    const { shortCode } = req.params;
    const format = String(req.query.format || 'dataurl').toLowerCase();
    const size = Math.min(Math.max(Number(req.query.size) || 320, 64), 1024);

    const url = await Url.findOne({ shortCode });
    if (!url) {
        return res.status(404).json({ error: 'URL Not Found' });
    }

    const target = `${publicBaseUrl(req)}/${shortCode}`;
    const options = { width: size, margin: 1, errorCorrectionLevel: 'M' };

    if (format === 'png') {
        const buffer = await QRCode.toBuffer(target, { ...options, type: 'png' });
        res.type('png');
        res.setHeader('Content-Disposition', `attachment; filename="${shortCode}-qr.png"`);
        return res.send(buffer);
    }

    // Data URLs are deterministic per (code, size), so they cache cleanly.
    const cacheKey = `${keys.qr(shortCode)}:${size}`;
    const cached = await cacheGet(cacheKey);
    if (cached) {
        return res.json({ shortCode, shortUrl: target, dataUrl: cached.dataUrl, cached: true });
    }

    const dataUrl = await QRCode.toDataURL(target, options);
    await cacheSet(cacheKey, { dataUrl }, 60 * 60 * 24);

    res.json({ shortCode, shortUrl: target, dataUrl, cached: false });
}

async function RedirectUrl(req, res) {
    const { shortCode } = req.params;

    const cacheKey = keys.shortCode(shortCode);
    const cached = await cacheGet(cacheKey);

    let originalUrl;
    let expiryDate;

    if (cached) {
        originalUrl = cached.originalUrl;
        expiryDate = cached.expiryDate;
    } else {
        const url = await Url.findOne({ shortCode });
        if (!url) {
            return res.status(404).json({ error: 'URL not found' });
        }
        originalUrl = url.originalUrl;
        expiryDate = url.expiryDate;

        // Only cache up to the expiry so an expired link can't outlive its TTL.
        const ttl = expiryDate
            ? Math.floor((new Date(expiryDate).getTime() - Date.now()) / 1000)
            : 60 * 60 * 24;
        if (ttl > 0) {
            await cacheSet(cacheKey, { originalUrl, expiryDate }, Math.min(ttl, 60 * 60 * 24));
        }
    }

    if (isExpired({ expiryDate })) {
        await cacheDel(cacheKey);
        return res.status(410).json({ error: 'Link Expired' });
    }

    // Analytics must not block the redirect from being correct, but we do want
    // it durable, so update before responding.
    await Url.updateOne(
        { shortCode },
        { $inc: { clicks: 1 }, $set: { lastAccessed: new Date() } }
    );

    res.redirect(originalUrl);
}

module.exports = {
    CreateUrl,
    SearchUrl,
    Deleteurl,
    Updateurl,
    GetQrCode,
    RedirectUrl,
    normalizeUrl,
    generateUniqueCode
};
