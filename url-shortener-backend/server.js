const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt')
const app = express();
const jwt = require('jsonwebtoken')
const EventEmitter = require('events')
const User = require('./models/user.models');
const Url = require('./models/url.models');
const urlRoutes = require('./routes/urlRoutes');
const userRoutes = require('./routes/userRoutes')
const authMiddleware = require('./middleware/authMiddleware');
const cookieParser = require('cookie-parser')
app.use(express.json());
app.use(cookieParser())
app.use(cors(
    {
        origin: 'http://localhost:3000',
        credentials: true
    }
));
require("dotenv").config();

const MONGOURI = process.env.MONGO_URI;

mongoose.connect(MONGOURI)
    .then(() => console.log("MongoDB Connected!"))
    .catch((err) => console.log("Connection Error:", err));



app.get('/', (req, res) => {
    res.send("Hello Shivani")
})

app.use('/api/v1/auth', userRoutes);
app.use('/api/v1/urls', urlRoutes);
app.get('/:Shorturl', async (req, res) => {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode })
    if (!url) {
        return res.status(404).send('URL not found')
    }
    if (url.expiryDate && new Date() > url.expiryDate) {
        return res.status(410).send('Link Expired');
    }
    url.clicks += 1;
    url.lastAccessed = new Date()

    await url.save()
    res.redirect(url.originalUrl)
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
});