const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret', {
        expiresIn: '30d'
    });
};

// --- Standard Signup ---
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;
        if (!name || !email || !password) return res.status(400).json({ success: false, message: 'Please provide name, email, and password.' });

        const userExists = await User.findOne({ email });
        if (userExists) return res.status(400).json({ success: false, message: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            phone,
            authProvider: 'local'
        });

        res.status(201).json({ success: true, token: generateToken(user._id), user: { _id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        console.error('Signup Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// --- Standard Login ---
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).json({ success: false, message: 'Please provide email and password' });

        const user = await User.findOne({ email });
        if (!user || user.authProvider !== 'local') return res.status(401).json({ success: false, message: 'Invalid credentials or user signed up via Social Login.' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        res.json({ success: true, token: generateToken(user._id), user: { _id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// --- OTP Logic ---
const sendEmail = async (options) => {
    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER || process.env.SMTP_USER,
            pass: process.env.EMAIL_PASS || process.env.SMTP_PASS
        }
    });

    const mailOptions = {
        from: `Namandarshan <${process.env.EMAIL_USER || process.env.SMTP_USER}>`,
        to: options.email,
        subject: options.subject,
        text: options.message,
        html: options.html
    };

    await transporter.sendMail(mailOptions);
};

router.post('/send-otp', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ success: false, message: 'Please provide an email.' });

        let user = await User.findOne({ email });
        if (!user) {
            // If user doesn't exist, we can create a temporary user or just reject.
            return res.status(404).json({ success: false, message: 'User not found. Please sign up first.' });
        }

        const otp = Math.floor(1000 + Math.random() * 9000).toString(); // 4-digit OTP
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 mins
        await user.save();

        const message = `Your login OTP is: ${otp}. It is valid for 10 minutes.`;
        try {
            await sendEmail({ email: user.email, subject: 'Namandarshan - Login OTP', message });
            res.json({ success: true, message: 'OTP sent to email.' });
        } catch (err) {
            user.otp = undefined;
            user.otpExpire = undefined;
            await user.save();
            console.error('Email send failed:', err);
            return res.status(500).json({ success: false, message: 'Email could not be sent.' });
        }
    } catch (error) {
        console.error('Send OTP Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.post('/verify-otp', async (req, res) => {
    try {
        const { email, otp } = req.body;
        if (!email || !otp) return res.status(400).json({ success: false, message: 'Please provide email and OTP.' });

        const user = await User.findOne({
            email,
            otp,
            otpExpire: { $gt: Date.now() }
        });

        if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired OTP.' });

        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save();

        res.json({ success: true, token: generateToken(user._id), user: { _id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        console.error('Verify OTP Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// --- Forgot/Reset Password ---
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ success: false, message: 'No user found with this email.' });

        const resetToken = crypto.randomBytes(20).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 min
        await user.save();

        // Frontend URL
        const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:8080';
        const resetUrl = `${FRONTEND_URL}/reset-password/${resetToken}`;

        const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;
        const html = `<h3>Password Reset</h3><p>Click <a href="${resetUrl}">here</a> to reset your password. It is valid for 10 minutes.</p>`;

        try {
            await sendEmail({ email: user.email, subject: 'Namandarshan - Password Reset', message, html });
            res.json({ success: true, message: 'Email sent.' });
        } catch (err) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;
            await user.save();
            return res.status(500).json({ success: false, message: 'Email could not be sent' });
        }
    } catch (error) {
        console.error('Forgot Password Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.post('/reset-password/:token', async (req, res) => {
    try {
        const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) return res.status(400).json({ success: false, message: 'Invalid token' });

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(req.body.password, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.json({ success: true, token: generateToken(user._id), message: 'Password reset successful.' });
    } catch (error) {
        console.error('Reset Password Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// --- Social Login Dummy Route ---
router.post('/social-login', async (req, res) => {
    try {
        const { provider, email, name, socialId } = req.body;
        // The token logic should ideally verify the provider's actual JWT on the backend.
        // For simplicity and to prevent hardcoding secrets here initially, we assume the frontend sent trusted data
        // (In a prod env, you would use google-auth-library or similar)

        if (!email || !provider) return res.status(400).json({ success: false, message: 'Email and provider required.' });

        let user = await User.findOne({ email });

        if (!user) {
            user = await User.create({
                name: name || 'User',
                email,
                authProvider: provider,
                socialId: socialId || ''
            });
        }

        res.json({ success: true, token: generateToken(user._id), user: { _id: user._id, name: user.name, email: user.email } });
    } catch (error) {
        console.error('Social Login Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

router.get('/me', async (req, res) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) return res.status(401).json({ success: false, message: 'Not authorized' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
        const user = await User.findById(decoded.id).select('-password -otp -resetPasswordToken -resetPasswordExpire');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        res.json({ success: true, user });
    } catch (error) {
        res.status(401).json({ success: false, message: 'Token failed' });
    }
});

module.exports = router;
