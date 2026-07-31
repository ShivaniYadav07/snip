const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();
app.use(express.json());
app.use(cors());
require("dotenv").config();

const MONGOURI = process.env.MONGO_URI;

mongoose.connect(MONGOURI)
    .then(() => console.log("MongoDB Connected!"))
    .catch((err) => console.log("Connection Error:", err));

const urlSchema = new mongoose.Schema({
    originalUrl: { type: String, required: true },
    shortCode: { type: String, required: true, unique: true },
    clicks: { type: Number, default: 0 },
    createdAt: { type: Date, default: Date.now },
    lastAccessed: { type: Date },
    expiryDate: { type: Date },
});

const Url = mongoose.model('Url', urlSchema);


app.get('/', (req, res) => {
    res.send("Hello Shivani")
})

app.post('/api/urls', async (req, res) => {
    const { originalUrl, customAlias, expiryDate } = req.body;

    const shortCode = customAlias || Math.random().toString(36).substring(2, 8);

    const existingUrl = await Url.findOne({ shortCode });
    if (existingUrl) {
        return res.status(400).json({ error: 'Alias already exist' })
    }

    const newUrl = new Url({
        originalUrl,
        shortCode,
        expiryDate
    })
    await newUrl.save()

    res.send({
        shortCode,
        shortUrl: `http://localhost:3000/${shortCode}`
    })
})

app.get('/api/urls', async (req, res) => {
    const { search, status, page = 1, limit = 5 } = req.query;

    let filter = {};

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

    const skip = (page - 1) * limit;

    const urls = await Url.find(filter).skip(skip).limit(Number(limit));
    const total = await Url.countDocuments(filter);

    res.json({
        urls,
        total,
        currentPage: Number(page),
        totalPages: Math.ceil(total / limit)
    });
});
app.delete('/api/urls/:id', async (req, res) => {
    const { id } = req.params;

    const deletedUrl = await Url.findByIdAndDelete(id);

    if (!deletedUrl) {
        return res.status(404).json({ error: 'URL Nahi Mila' });
    }

    res.json({ message: 'URL Delete Ho Gaya' });
});

app.patch('/api/urls/:id', async (req, res) => {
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
});
app.get('/:shortCode', async (req, res) => {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode })
    if (!url) {
        return res.status(404).send('URL not found')
    }
    if (url.expiryDate && new Date() > url.expiryDate) {
        return res.status(410).send('Ye Link Expire Ho Chuka Hai');
    }
    url.clicks += 1;
    url.lastAccessed = new Date()

    await url.save()
    res.redirect(url.originalUrl)
})
app.listen(5001, () => {
    console.log("Server is running on port 5001")
});