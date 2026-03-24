const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: null
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    name: {
        type: String,
        trim: true
    },
    activityType: {
        type: String,
        required: true,
        enum: ['page_view', 'click', 'form_start', 'form_abandon', 'booking_attempt', 'search', 'manual_log']
    },
    description: {
        type: String,
        required: true
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    collection: 'user_activities'
});

// Indexes for performance
userActivitySchema.index({ email: 1 });
userActivitySchema.index({ userId: 1 });
userActivitySchema.index({ timestamp: -1 });

module.exports = mongoose.model('UserActivity', userActivitySchema);
