const mongoose = require('mongoose');

const FormDumpSchema = new mongoose.Schema({
    sessionId: {
        type: String,
        required: true,
        unique: true
    },
    formType: {
        type: String,
        enum: ['darshan', 'puja', 'prasadam', 'chadhava', 'yatra', 'astro', 'general', 'temple', 'package', 'international_inquiry'],
        required: true
    },
    formData: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    serviceName: {
        type: String,
        default: ''
    },
    pageUrl: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ['in_progress', 'abandoned', 'converted'],
        default: 'in_progress'
    },
    userAgent: {
        type: String,
        default: ''
    },
    isNotified: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true,
    collection: 'formdumps'
});

// Indexes for performance
FormDumpSchema.index({ status: 1 });
FormDumpSchema.index({ formType: 1 });
FormDumpSchema.index({ createdAt: -1 });

module.exports = mongoose.model('FormDump', FormDumpSchema);
