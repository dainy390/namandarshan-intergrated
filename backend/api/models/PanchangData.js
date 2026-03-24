const mongoose = require('mongoose');

const panchangDataSchema = new mongoose.Schema({
    dateKey: {
        type: String,
        required: true,
        unique: true, // "YYYY-MM-DD"
    },
    data: {
        type: Object,
        required: true,
    },
    fetchedAt: {
        type: Date,
        default: Date.now,
    }
});

// Auto-delete records older than 7 days using TTL index
panchangDataSchema.index({ fetchedAt: 1 }, { expireAfterSeconds: 604800 });

module.exports = mongoose.model('PanchangData', panchangDataSchema);
