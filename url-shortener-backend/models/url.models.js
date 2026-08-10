const mongoose = require('mongoose');
const urlSchema = new mongoose.Schema({
    originalUrl: { type: String, required: true },
    // Canonical form of originalUrl — the key deduplication matches on.
    normalizedUrl: { type: String, index: true },
    shortCode: { type: String, required: true, unique: true },
    clicks: { type: Number, default: 0 },
    createdBy: {type: mongoose.Schema.Types.ObjectId, ref: 'User'},
    createdAt: { type: Date, default: Date.now },
    lastAccessed: { type: Date },
    expiryDate: { type: Date },
});

// Backs the dedup lookup: "does this owner already have this exact link?"
urlSchema.index({ normalizedUrl: 1, createdBy: 1 });

const Url = mongoose.model('Url', urlSchema);
module.exports = Url
