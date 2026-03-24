const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Newsletter = require('../models/Newsletter');
const User = require('../models/User');
const Lead = require('../models/Lead');
const Booking = require('../models/Booking');
const Order = require('../models/Order');
const { generateNewsletterHtml } = require('../utils/newsletterTemplate');
const nodemailer = require('nodemailer');

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../../public/images/newsletter');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'pamphlet-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only images are allowed'));
        }
    }
});

// Middleware to check if user is master_admin
const requireMasterAdmin = (req, res, next) => {
    const userId = req.headers['x-user-id'] || req.query.userId;
    if (userId === 'amardeep') {
        next();
    } else {
        res.status(403).json({ success: false, message: 'Unauthorized. Master Admin only.' });
    }
};

// --- ROUTES ---

// Upload image
router.post('/upload', (req, res, next) => {
    console.log('[Newsletter Router] POST /upload hit');
    next();
}, requireMasterAdmin, upload.single('pamphlet'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }
        const filePath = `/images/newsletter/${req.file.filename}`;
        res.json({ success: true, url: filePath });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Create Newsletter
router.post('/create', requireMasterAdmin, async (req, res) => {
    try {
        const { title, pamphletUrl, content } = req.body;
        const newsletter = new Newsletter({
            title,
            pamphletUrl,
            content,
            status: 'draft',
            createdBy: req.headers['x-user-id'] || 'amardeep'
        });
        await newsletter.save();
        res.status(201).json({ success: true, data: newsletter });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Fetch all newsletters
router.get('/all', requireMasterAdmin, async (req, res) => {
    try {
        const newsletters = await Newsletter.find().sort({ createdAt: -1 });
        res.json({ success: true, data: newsletters });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Test send newsletter to specific email
router.post('/test', requireMasterAdmin, async (req, res) => {
    try {
        const { email, newsletterId } = req.body;
        const newsletter = await Newsletter.findById(newsletterId);
        
        if (!newsletter) {
            return res.status(404).json({ success: false, message: 'Newsletter not found' });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.BLAST_MAIL_USER,
                pass: process.env.BLAST_MAIL_PASS,
            },
        });

        let finalPamphletUrl = newsletter.pamphletUrl;
        let attachments = [];

        if (finalPamphletUrl.startsWith('/images/')) {
            // Local image - use CID attachment
            const filename = path.basename(finalPamphletUrl);
            const localFilePath = path.join(__dirname, '../../public', finalPamphletUrl);
            
            if (fs.existsSync(localFilePath)) {
                attachments.push({
                    filename: filename,
                    path: localFilePath,
                    cid: 'pamphlet' // referenced in template
                });
                finalPamphletUrl = 'cid:pamphlet';
            } else {
                const backendUrl = process.env.BACKEND_URL || 'https://namandarshan.com';
                finalPamphletUrl = `${backendUrl}${finalPamphletUrl}`;
            }
        }

        const html = generateNewsletterHtml(finalPamphletUrl, email);

        // Always attach logo as CID
        const logoPath = path.join(__dirname, '../../public/images/logo.png');
        if (fs.existsSync(logoPath)) {
            attachments.push({
                filename: 'logo.png',
                path: logoPath,
                cid: 'logo'
            });
        }

        await transporter.sendMail({
            from: `"Naman Darshan" <${process.env.BLAST_MAIL_USER}>`,
            to: email,
            subject: newsletter.title,
            html: html,
            attachments: attachments
        });

        res.json({ success: true, message: 'Test email sent successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Delete newsletter
router.delete('/:id', requireMasterAdmin, async (req, res) => {
    try {
        const newsletter = await Newsletter.findByIdAndDelete(req.params.id);
        if (!newsletter) {
            return res.status(404).json({ success: false, message: 'Newsletter not found' });
        }
        res.json({ success: true, message: 'Newsletter deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Unsubscribe endpoint (Public)
router.get('/unsubscribe/:email', async (req, res) => {
    try {
        const email = req.params.email;
        const update = { newsletterSubscription: false };

        await Promise.all([
            User.updateMany({ email: email }, update),
            Lead.updateMany({ email: email }, update),
            Booking.updateMany({ 'userDetails.email': email }, update),
            Order.updateMany({ 'userDetails.email': email }, update)
        ]);

        res.send('<h1>Unsubscribed Successfully</h1><p>You will no longer receive our weekly newsletter.</p>');
    } catch (error) {
        res.status(500).send('Error during unsubscription');
    }
});

module.exports = router;
