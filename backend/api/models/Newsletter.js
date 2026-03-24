const mongoose = require('mongoose');

const NewsletterSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    content: {
        type: String, // Can store HTML or a description
    },
    pamphletUrl: {
        type: String,
        required: true // The image/pamphlet from the screenshot
    },
    status: {
        type: String,
        enum: ['draft', 'scheduled', 'sent'],
        default: 'draft'
    },
    scheduledAt: {
        type: Date,
    },
    sentAt: {
        type: Date,
    },
    stats: {
        totalSent: { type: Number, default: 0 },
        successCount: { type: Number, default: 0 },
        failCount: { type: Number, default: 0 }
    },
    createdBy: {
        type: String, // UserId of the master_admin
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Newsletter', NewsletterSchema);
