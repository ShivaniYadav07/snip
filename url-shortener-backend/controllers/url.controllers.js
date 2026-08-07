const Url = require("../models/url.models");

function publicBaseUrl(req) {
    const configured = process.env.PUBLIC_BASE_URL;
    if (configured) return configured.replace(/\/$/, '');

    const proto = req.headers['x-forwarded-proto'] || req.protocol;
    return `${proto}://${req.get('host')}`;
}

async function CreateUrl(req, res) {
    const { originalUrl, customAlias, expiryDate } = req.body;

    const shortCode = customAlias || Math.random().toString(36).substring(2, 8);

    const existingUrl = await Url.findOne({ shortCode });
    if (existingUrl) {
        return res.status(400).json({ error: 'Alias already exist' })
    }

    const newUrl = new Url({
        originalUrl,
        shortCode,
        expiryDate,
        createdBy: req.user.userId
    })
    await newUrl.save()

    res.send({
        shortCode,
        shortUrl: `${publicBaseUrl(req)}/${shortCode}`
    })
}

async function SearchUrl(req, res) {
    const { search, status, page = 1, limit = 5 } = req.query;

    let filter = {createdBy: req.userId};

    if (search) {
        filter.$or = [
            { originalUrl: { $regex: search, $options: 'i' } },
            { shortCode: { $regex: search, $options: 'i' } }
        ];
    }

    if (status === 'expired') {
        filter.expiryDate = { $lt: new Date() };
    } else if (status === 'active') {
        filter.$or = [
            { expiryDate: null },
            { expiryDate: { $gte: new Date() } }
        ];
    }

    const pageSize = Math.min(Number(limit) || 5, 100);

    const skip = (Number(page) - 1) * pageSize;

    const urls = await Url.find(filter).skip(skip).limit(pageSize);
    const total = await Url.countDocuments(filter);

    res.json({
        urls,
        total,
        currentPage: Number(page),
        totalPages: Math.ceil(total / limit)
    });
};
async function Deleteurl(req, res) {
    const { id } = req.params;

    const deletedUrl = await Url.findByIdAndDelete(id);

    if (!deletedUrl) {
        return res.status(404).json({ error: 'URL Not Found' });
    }

    res.json({ message: 'URL Deleted' });
};

async function Updateurl(req, res) {
    const { id } = req.params;
    const { originalUrl, expiryDate } = req.body;

    const updatedUrl = await Url.findByIdAndUpdate(
        id,
        { originalUrl, expiryDate },
        { new: true }
    );

    if (!updatedUrl) {
        return res.status(404).json({ error: 'URL Nahi Mila' });
    }

    res.json(updatedUrl);
};


module.exports = { CreateUrl, SearchUrl, Deleteurl, Updateurl }