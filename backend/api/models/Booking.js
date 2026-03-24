const mongoose = require('mongoose');

// Booking model to match existing MongoDB Atlas schema
const BookingSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['darshan', 'puja', 'prasadam', 'chadhava', 'temple', 'general', 'package', 'astro', 'yatra', 'international_inquiry'],
    },
    serviceId: {
        type: String
    },
    serviceName: {
        type: String
    },
    source: {
        type: String,
        enum: ['website', 'call', 'whatsapp', 'referral', 'travel agent', 'social media', 'other'],
        default: 'website'
    },
    referredBy: {
        type: String
    },
    userDetails: {
        name: { type: String },
        mobile: { type: String },
        whatsapp: { type: String },
        email: { type: String },
        address: { type: String }
    },
    assignedTo: {
        type: String // To store Pandit/Agent name
    },
    performanceOwnerUserId: {
        type: String,
        default: null
    },
    performanceOwnerName: {
        type: String,
        default: null
    },
    transferHistory: [{
        fromUserId: { type: String },
        fromAgentName: { type: String },
        toUserId: { type: String },
        toAgentName: { type: String },
        transferredBy: { type: String },
        transferredByName: { type: String },
        note: { type: String },
        transferredAt: { type: Date, default: Date.now }
    }],
    notes: {
        type: String // General notes for quick access
    },
    maybeLaterDate: {
        type: Date
    },
    bookingDetails: {
        type: mongoose.Schema.Types.Mixed // Flexible for different booking types
    },
    invoices: [],
    activityLog: [],
    nextAction: {
        actionDate: { type: Date },
        actionType: {
            type: String,
            enum: ['call', 'email', 'whatsapp', 'follow-up', 'send-proposal', 'meeting', 'other']
        },
        notes: { type: String }
    },
    status: {
        type: String,
        default: 'new lead',
        enum: [
            'pending', 'confirmed', 'completed', 'cancelled', // Old statuses
            'new lead', 'contacted', 'not reachable', 'interested', // New statuses
            'follow-up schedule', 'proposal shared', 'negotiation',
            'converted/won', 'not interested', 'lost', 'duplicate/invalid',
            'maybe later'
        ]
    },
    feedbackSent: {
        type: Boolean,
        default: false
    },
    isTripCompleted: {
        type: Boolean,
        default: false
    },
    convertedDate: {
        type: Date,
        default: null
    },
    revenue: {
        type: Number,
        default: 0
    },
    assignedAt: {
        type: Date,
        default: null
    },
    newsletterSubscription: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: false, // Don't add timestamps since existing data doesn't have them
    collection: 'bookings' // Explicitly use 'bookings' collection
});

// Add indexes for performance
BookingSchema.index({ type: 1, status: 1 });
BookingSchema.index({ createdAt: -1 });
BookingSchema.index({ assignedTo: 1 });
BookingSchema.index({ performanceOwnerUserId: 1 });
BookingSchema.index({ 'userDetails.mobile': 1 });
BookingSchema.index({ 'userDetails.email': 1 });

module.exports = mongoose.model('Booking', BookingSchema);
