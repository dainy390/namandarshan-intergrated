const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    prasadamId: { type: String, required: true },
    prasadamTitle: { type: String, required: true },
    quantity: { type: Number, required: true, default: 1 },
    totalAmount: { type: Number }, // Optional, if we want to track price
    bookingDetails: { type: mongoose.Schema.Types.Mixed }, // For extra details like hotel, taxi, payment mode
    maybeLaterDate: { type: Date },
    userDetails: {
        name: { type: String, required: true },
        mobile: { type: String, required: true },
        email: { type: String, required: true },
        whatsapp: { type: String, required: true },
        address: { type: String, required: true }
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled', 'maybe later', 'new lead', 'contacted', 'interested', 'converted/won'], // Unified status enum
        default: 'new lead' // Changed default to match CRM flow
    },
    assignedTo: { type: String }, // For CRM assignment
    performanceOwnerUserId: { type: String, default: null },
    performanceOwnerName: { type: String, default: null },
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
    notes: { type: String }, // For CRM notes
    convertedDate: { type: Date, default: null },
    revenue: { type: Number, default: 0 },
    assignedAt: { type: Date, default: null },
    newsletterSubscription: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now }
});

OrderSchema.index({ assignedTo: 1 });
OrderSchema.index({ performanceOwnerUserId: 1 });

module.exports = mongoose.model('Order', OrderSchema);
