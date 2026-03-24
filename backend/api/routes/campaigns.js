const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const Booking = require('../models/Booking');

// Type Mappings for filters (reusing logic for consistency)
const TYPE_MAPPINGS = {
    darshan: ['darshan', 'temple'],
    puja: ['puja'],
    astro: ['astro'],
    chadhava: ['chadhava', 'Chadhava Service Request'],
    prasadam: ['prasadam', 'Prasadam Service Request'],
    yatra: ['yatra', 'general', 'General Inquiry', 'inquiry'],
    package: ['package']
};

// POST /api/crm/campaigns/send
// Send email blast
router.post('/send', async (req, res) => {
    try {
        const { subject, message, recipientType, serviceType, stage } = req.body;

        if (!subject || !message) {
            return res.status(400).json({ success: false, message: 'Subject and message are required' });
        }

        // 1. Build Query
        const query = {};

        // Filter by Service Type
        if (recipientType === 'serviceType' && serviceType && serviceType !== 'all') {
            const lowerType = serviceType.toLowerCase();
            const mappedTypes = TYPE_MAPPINGS[lowerType];
            if (mappedTypes) {
                query.type = { $in: mappedTypes };
            } else {
                query.type = serviceType;
            }
        }

        // Filter by Stage/Status
        if (recipientType === 'stage' && stage && stage !== 'all') {
            if (stage === 'new') query.status = { $in: ['new', 'pending'] };
            else if (stage === 'converted') query.status = { $in: ['confirmed', 'completed', 'paid'] };
            else query.status = stage;
        }

        // Ensure user has email
        query['userDetails.email'] = { $exists: true, $ne: '' };

        // 2. Fetch Recipients
        const rawRecipients = await Booking.find(query).select('userDetails.email userDetails.name');

        if (rawRecipients.length === 0) {
            return res.json({ success: true, message: 'No recipients found matching criteria', count: 0 });
        }

        // Deduplicate by email
        const uniqueRecipients = new Map();
        rawRecipients.forEach(r => {
            if (r.userDetails?.email) {
                const email = r.userDetails.email.toLowerCase().trim();
                if (!uniqueRecipients.has(email)) {
                    uniqueRecipients.set(email, r);
                }
            }
        });

        const recipients = Array.from(uniqueRecipients.values());
        console.log(`Sending to ${recipients.length} unique recipients (from ${rawRecipients.length} total matches)`);

        // 3. Configure Transporter
        const smptUser = process.env.BLAST_MAIL_USER;
        const smtpPass = process.env.BLAST_MAIL_PASS;

        if (!smptUser || !smtpPass) {
            return res.status(500).json({
                success: false,
                message: 'Blast Mail SMTP Configuration missing. Please check backend .env file for BLAST_MAIL_USER/PASS.'
            });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail', // Built-in service for Gmail
            auth: {
                user: smptUser,
                pass: smtpPass,
            },
        });

        // 4. Send Emails (Batched)
        let successCount = 0;
        let failCount = 0;

        // Send in parallel batches of 5
        const BATCH_SIZE = 5;
        for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
            const batch = recipients.slice(i, i + BATCH_SIZE);
            await Promise.all(batch.map(async (recipient) => {
                try {
                    const mailOptions = {
                        from: `"Temple Whisperer Team" <${smptUser}>`,
                        to: recipient.userDetails.email,
                        subject: subject,
                        text: message, // Plain text fallback
                        html: message.replace(/\n/g, '<br>') // Simple HTML conversion
                    };
                    await transporter.sendMail(mailOptions);
                    successCount++;
                } catch (err) {
                    console.error(`Failed to send to ${recipient.userDetails.email}:`, err);
                    failCount++;
                }
            }));

            // Optional delay between batches to be nice to Gmail
            if (i + BATCH_SIZE < recipients.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        res.json({
            success: true,
            message: `Campaign processed. Sent: ${successCount}, Failed: ${failCount}`,
            stats: { total: recipients.length, sent: successCount, failed: failCount }
        });

    } catch (error) {
        console.error('Campaign Error:', error);
        res.status(500).json({ success: false, message: 'Failed to send campaign', error: error.message });
    }
});

// POST /api/crm/campaigns/count
// Get recipient count for preview
router.post('/count', async (req, res) => {
    try {
        const { recipientType, serviceType, stage } = req.body;

        const query = {};
        // Filter by Service Type
        if (recipientType === 'serviceType' && serviceType && serviceType !== 'all') {
            const lowerType = serviceType.toLowerCase();
            const mappedTypes = TYPE_MAPPINGS[lowerType];
            if (mappedTypes) {
                query.type = { $in: mappedTypes };
            } else {
                query.type = serviceType;
            }
        }

        // Filter by Stage
        if (recipientType === 'stage' && stage && stage !== 'all') {
            if (stage === 'new') query.status = { $in: ['new', 'pending'] };
            else if (stage === 'converted') query.status = { $in: ['confirmed', 'completed', 'paid'] };
            else query.status = stage;
        }

        // Total Recipients (regardless of email presence)
        const totalCount = await Booking.countDocuments(query);

        // Valid Email Recipients (Unique by email)
        const emailQuery = { ...query };
        emailQuery['userDetails.email'] = { $exists: true, $ne: '' };

        // Count distinct emails for accuracy
        const uniqueEmails = await Booking.find(emailQuery).distinct('userDetails.email');
        const validEmailCount = uniqueEmails.length;

        res.json({
            success: true,
            total: totalCount,
            withEmail: validEmailCount
        });

    } catch (error) {
        console.error('Count Error:', error);
        res.status(500).json({ success: false, message: 'Failed to count recipients' });
    }
});

// POST /api/crm/campaigns/test
// Send a test email
router.post('/test', async (req, res) => {
    console.log('Received request to /api/crm/campaigns/test', req.body);
    try {
        const { email, subject, message } = req.body;

        if (!email || !subject || !message) {
            console.log('Missing required fields for test email');
            return res.status(400).json({ success: false, message: 'Email, subject, and message are required' });
        }

        const smptUser = process.env.BLAST_MAIL_USER;
        const smtpPass = process.env.BLAST_MAIL_PASS;

        console.log('Using SMTP User:', smptUser);
        console.log('SMTP Pass exists:', !!smtpPass);

        if (!smptUser || !smtpPass) {
            console.error('Blast Mail SMTP Configuration missing in .env');
            return res.status(500).json({
                success: false,
                message: 'Blast Mail SMTP Configuration missing'
            });
        }

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: smptUser,
                pass: smtpPass,
            },
        });

        const mailOptions = {
            from: `"Temple Whisperer Team (Test)" <${smptUser}>`,
            to: email,
            subject: `[TEST] ${subject}`,
            text: message,
            html: message.replace(/\n/g, '<br>')
        };

        console.log('Attempting to send test email to:', email);
        const info = await transporter.sendMail(mailOptions);
        console.log('Test email sent successfully. MsgID:', info.messageId);

        res.json({
            success: true,
            message: `Test email sent to ${email}`
        });

    } catch (error) {
        console.error('Test Email Error:', error);
        res.status(500).json({ success: false, message: 'Failed to send test email', error: error.message });
    }
});

module.exports = router;
