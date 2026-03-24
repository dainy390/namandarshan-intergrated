const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        // Password is not required if they signed up via Social Login
    },
    phone: {
        type: String,
        trim: true
    },
    authProvider: {
        type: String,
        enum: ['local', 'google', 'facebook', 'apple'],
        default: 'local'
    },
    socialId: {
        type: String,
    },
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    otp: String,
    otpExpire: Date,
    newsletterSubscription: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
