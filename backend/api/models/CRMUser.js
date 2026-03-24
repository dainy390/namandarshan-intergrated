const mongoose = require('mongoose');

const CRMUserSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    agentName: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true,
        unique: true,
        sparse: true // Allows multiple users to have null/undefined email without violating unique constraint
    },
    otp: {
        type: String
    },
    otpExpire: {
        type: Date
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['master_admin', 'admin', 'agent', 'manager', 'team'],
        default: 'agent',
        required: true,
        set: (value) => value === 'team' ? 'manager' : value
    },
    isActive: {
        type: Boolean,
        default: true
    },
    permissions: [{
        type: String,
        enum: ['view_leads', 'edit_leads', 'delete_leads', 'export_data', 'manage_users', 'view_stats']
    }],
    reportsTo: {
        type: String, // userId of the parent (manager/admin/master_admin)
        default: null,
        trim: true,
        lowercase: true
    },
    createdBy: {
        type: String,
        default: 'system'
    },
    lastLogin: {
        type: Date
    }
}, {
    timestamps: true
});

// Index for faster queries

CRMUserSchema.index({ role: 1, isActive: 1 });

// Method to check if user has permission
CRMUserSchema.methods.hasPermission = function (permission) {
    return (Array.isArray(this.permissions) && this.permissions.includes(permission)) || this.role === 'master_admin';
};

module.exports = mongoose.model('CRMUser', CRMUserSchema);
