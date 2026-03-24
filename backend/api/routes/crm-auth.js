const express = require('express');
const router = express.Router();
const CRMUser = require('../models/CRMUser');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { buildUserIdLookupQuery, normalizeCRMRole, normalizeUserId, serializeCRMUser } = require('../utils/crmAccess');

const comparePassword = async (password, hash) => {
    // Support both bcrypt hashed passwords and legacy plain-text passwords
    const isBcrypt = hash && hash.startsWith('$2');
    if (isBcrypt) {
        return await bcrypt.compare(password, hash);
    }
    // Fallback: plain-text comparison for legacy accounts
    return password === hash;
};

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
    };

    await transporter.sendMail(mailOptions);
};

const maskEmail = (email) => {
    if (!email) return '';
    const [name, domain] = email.split('@');
    if (!name || !domain) return email;
    const maskedName = name.length > 2 ? name.substring(0, 2) + '*'.repeat(name.length - 2) : name;
    return `${maskedName}@${domain}`;
};

// Login endpoint
router.post('/login', async (req, res) => {
    try {
        const { userId, password } = req.body;
        const normalizedUserId = normalizeUserId(userId);

        if (!normalizedUserId || !password) {
            return res.status(400).json({
                success: false,
                message: 'User ID and password are required'
            });
        }

        // Find user by userId
        const user = await CRMUser.findOne(buildUserIdLookupQuery(normalizedUserId));

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if user is active
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: 'Account is deactivated. Please contact administrator.'
            });
        }

        // Verify password
        const isPasswordValid = await comparePassword(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const role = normalizeCRMRole(user.role);

        // Standard Login for master_admin
        if (role === 'master_admin') {
            await CRMUser.findOneAndUpdate(
                { _id: user._id },
                { lastLogin: new Date() }
            );

            return res.json({
                success: true,
                message: 'Login successful',
                user: serializeCRMUser({
                    ...user.toObject(),
                    role
                })
            });
        }

        // For all other users, enforce Email Setup & OTP
        if (!user.email) {
             return res.json({
                 success: true,
                 emailRequired: true,
                 userId: user.userId,
                 message: 'Email setup required.'
             });
        }

        // User has an email, generate and send OTP
        const otp = Math.floor(1000 + Math.random() * 9000).toString(); // 4-digit OTP
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 mins
        await user.save(); // Save OTP

        const message = `Your CRM login OTP is: ${otp}. It is valid for 10 minutes.`;
        try {
            await sendEmail({ email: user.email, subject: 'Namandarshan CRM - Login OTP', message });
            return res.json({ 
                success: true, 
                otpRequired: true, 
                userId: user.userId,
                email: maskEmail(user.email),
                message: 'OTP sent to your email.' 
            });
        } catch (err) {
            user.otp = undefined;
            user.otpExpire = undefined;
            await user.save();
            console.error('Email send failed:', err);
            return res.status(500).json({ success: false, message: 'OTP Email could not be sent. Please contact administrator.' });
        }

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
});

// Setup Email Endpoint
router.post('/send-setup-otp', async (req, res) => {
    try {
        const { userId, password, email } = req.body;
        const normalizedUserId = normalizeUserId(userId);
        const normalizedEmail = String(email).trim().toLowerCase();

        if (!normalizedUserId || !password || !normalizedEmail) {
            return res.status(400).json({ success: false, message: 'User ID, password, and email are required.' });
        }

        const user = await CRMUser.findOne(buildUserIdLookupQuery(normalizedUserId));
        if (!user || !user.isActive || !(await comparePassword(password, user.password))) {
             return res.status(401).json({ success: false, message: 'Invalid credentials or inactive account.' });
        }

        if (user.email) {
             return res.status(400).json({ success: false, message: 'Email already setup. Please login using standard OTP.' });
        }

        // Check if email is already in use by another user
        const existingEmailUser = await CRMUser.findOne({ email: normalizedEmail });
        if (existingEmailUser) {
             return res.status(400).json({ success: false, message: 'Email is already registered to another CRM user.' });
        }

        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000;
        await user.save();

        const message = `Your CRM Email Setup OTP is: ${otp}. It is valid for 10 minutes.`;
        try {
            await sendEmail({ email: normalizedEmail, subject: 'Namandarshan CRM - Setup OTP', message });
            return res.json({ 
                success: true, 
                message: 'Setup OTP sent to your new email.' 
            });
        } catch (err) {
            user.otp = undefined;
            user.otpExpire = undefined;
            await user.save();
            console.error('Setup email send failed:', err);
            return res.status(500).json({ success: false, message: 'OTP could not be sent. Check email address.' });
        }
    } catch (error) {
        console.error('Setup OTP error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Verify Setup OTP Endpoint
router.post('/verify-setup-otp', async (req, res) => {
    try {
        const { userId, password, email, otp } = req.body;
        const normalizedUserId = normalizeUserId(userId);
        const normalizedEmail = String(email).trim().toLowerCase();

        if (!normalizedUserId || !password || !normalizedEmail || !otp) {
            return res.status(400).json({ success: false, message: 'All fields including OTP are required.' });
        }

        const user = await CRMUser.findOne({
            ...buildUserIdLookupQuery(normalizedUserId),
            otp,
            otpExpire: { $gt: Date.now() }
        });

        if (!user || !(await comparePassword(password, user.password))) {
             return res.status(400).json({ success: false, message: 'Invalid credentials or expired/incorrect OTP.' });
        }

        // Valid OTP! Save the new email and clear OTP
        user.email = normalizedEmail;
        user.otp = undefined;
        user.otpExpire = undefined;
        user.lastLogin = new Date();
        await user.save();

        res.json({
            success: true,
            message: 'Setup successful. Logged in.',
            user: serializeCRMUser({
                ...user.toObject(),
                role: normalizeCRMRole(user.role)
            })
        });

    } catch (error) {
        console.error('Verify Setup OTP error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Verify Login OTP Endpoint
router.post('/verify-login-otp', async (req, res) => {
    try {
        const { userId, password, otp } = req.body;
        const normalizedUserId = normalizeUserId(userId);

        if (!normalizedUserId || !password || !otp) {
            return res.status(400).json({ success: false, message: 'User ID, password, and OTP are required.' });
        }

        const user = await CRMUser.findOne({
            ...buildUserIdLookupQuery(normalizedUserId),
            otp,
            otpExpire: { $gt: Date.now() }
        });

        if (!user || !(await comparePassword(password, user.password))) {
             return res.status(400).json({ success: false, message: 'Invalid credentials or expired/incorrect OTP.' });
        }

        // Valid OTP! Clear OTP and login
        user.otp = undefined;
        user.otpExpire = undefined;
        user.lastLogin = new Date();
        await user.save();

        res.json({
            success: true,
            message: 'Login successful.',
            user: serializeCRMUser({
                ...user.toObject(),
                role: normalizeCRMRole(user.role)
            })
        });

    } catch (error) {
        console.error('Verify Login OTP error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Logout endpoint (for session cleanup if needed)
router.post('/logout', async (req, res) => {
    try {
        res.json({ success: true, message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error during logout' });
    }
});

// Verify user session/token (placeholder for future enhancement)
router.get('/verify', async (req, res) => {
    try {
        res.json({ success: true, message: 'Session valid' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Session verification failed' });
    }
});

module.exports = router;
