const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
    leadId: {
        type: String,
        unique: true
    },
    leadInformation: {
        name: { type: String, required: true, trim: true },
        email: { type: String, trim: true, lowercase: true },
        source: {
            type: String,
            default: 'website',
            enum: ['website', 'call', 'whatsapp', 'referral', 'travel agent', 'social media', 'direct', 'other']
        },
        referredBy: {
            type: String,
            trim: true
        }
    },
    contactDetails: {
        mobile: { type: String, required: true, trim: true },
        whatsapp: { type: String, trim: true },
        alternatePhone: { type: String, trim: true }
    },
    templeAndDate: {
        temple: { type: String, trim: true },
        preferredDate: { type: Date },
        serviceType: {
            type: String,
            enum: ['darshan', 'puja', 'prasadam', 'chadhava', 'yatra', 'astro', 'other']
        }
    },
    currentStage: {
        type: String,
        enum: [
            'new lead',
            'contacted',
            'not reachable',
            'interested',
            'follow-up schedule',
            'proposal shared',
            'negotiation',
            'converted/won',
            'not interested',
            'lost',
            'duplicate/invalid',
            'maybe later'
        ],
        default: 'new lead',
        required: true
    },
    maybeLaterDate: {
        type: Date
    },
    assignedTo: {
        type: String, // userId of the agent
        default: null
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
    nextAction: {
        action: { type: String, trim: true },
        dueDate: { type: Date },
        notes: { type: String, trim: true }
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'archived'],
        default: 'active'
    },
    notes: [{
        text: { type: String, required: true },
        addedBy: { type: String, required: true }, // userId
        addedByName: { type: String }, // agentName for display
        timestamp: { type: Date, default: Date.now }
    }],
    // Activity log for tracking all changes
    activityLog: [{
        timestamp: { type: Date, default: Date.now },
        action: {
            type: String,
            enum: ['status_change', 'note_added', 'invoice_generated', 'lead_created', 'lead_updated', 'assignment_changed'],
            required: true
        },
        previousStatus: { type: String },
        newStatus: { type: String },
        changedBy: { type: String }, // userId
        changedByName: { type: String }, // agentName for display
        description: { type: String },
        metadata: { type: mongoose.Schema.Types.Mixed } // Additional data as needed
    }],
    // Invoice records
    invoices: [{
        invoiceNumber: { type: String, required: true, unique: true },
        invoiceDate: { type: Date, default: Date.now },
        customerName: { type: String },
        customerId: { type: String }, // Aadhaar/PAN/Passport
        customerIdType: { type: String, enum: ['aadhaar', 'pan', 'passport', 'other'] },
        charges: [{
            name: { type: String, required: true },
            amount: { type: Number, required: true }
        }],
        totalAmount: { type: Number, required: true },
        generatedBy: { type: String }, // userId
        generatedByName: { type: String }
    }],
    // Duplicate detection
    duplicateFlags: {
        isDuplicate: { type: Boolean, default: false },
        matchedLeads: [{ type: String }], // Array of leadIds
        reason: { type: String }, // Why it's marked as duplicate
        checkedAt: { type: Date }
    },
    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        default: null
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
    }
}, {
    timestamps: true
});

// Indexes for performance

LeadSchema.index({ currentStage: 1, status: 1 });
LeadSchema.index({ assignedTo: 1, status: 1 });
LeadSchema.index({ performanceOwnerUserId: 1, status: 1 });
LeadSchema.index({ 'leadInformation.email': 1 });
LeadSchema.index({ 'contactDetails.mobile': 1 });
LeadSchema.index({ 'templeAndDate.preferredDate': 1 });
LeadSchema.index({ createdAt: -1 });


// Auto-generate leadId before saving
LeadSchema.pre('save', async function () {
    if (!this.leadId) {
        const count = await mongoose.model('Lead').countDocuments();
        this.leadId = `LEAD${String(count + 1).padStart(6, '0')}`;
    }

    // Log lead creation in activity log
    if (this.isNew && this.activityLog.length === 0) {
        this.activityLog.push({
            action: 'lead_created',
            newStatus: this.currentStage,
            description: 'Lead was created',
            timestamp: new Date()
        });
    }
});

module.exports = mongoose.model('Lead', LeadSchema);
