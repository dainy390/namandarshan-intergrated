const cron = require('node-cron');
const Newsletter = require('../api/models/Newsletter');
const User = require('../api/models/User');
const Lead = require('../api/models/Lead');
const Booking = require('../api/models/Booking');
const Order = require('../api/models/Order');
const nodemailer = require('nodemailer');
const { generateNewsletterHtml } = require('../api/utils/newsletterTemplate');
const path = require('path');
const fs = require('fs');

const startNewsletterCron = () => {
    // Schedule for Monday at 8:00 AM Indian Time (which is 2:30 AM UTC)
    // '0 8 * * 1' -> Minute 0, Hour 8, Day of Month *, Month *, Day of Week 1 (Monday)
    // Note: Node-cron uses server time. If server is in UTC, we need to adjust.
    // Given the user is in India, I'll assume server time might be different, 
    // but typically standard is to use UTC or explicit timezone.
    
    cron.schedule('0 8 * * 1', async () => {
        console.log('[Newsletter Cron] Starting weekly newsletter send...');
        
        try {
            // 1. Find the latest newsletter marked as 'scheduled' or 'draft'
            // We take the most recent draft/scheduled one to be the "this week's" newsletter
            const newsletter = await Newsletter.findOne({ 
                status: { $in: ['draft', 'scheduled'] } 
            }).sort({ createdAt: -1 });

            if (!newsletter) {
                console.log('[Newsletter Cron] No draft/scheduled newsletter found to send.');
                return;
            }

            // 2. Fetch all unique subscribed emails
            const emails = new Set();

            const [users, leads, bookings, orders] = await Promise.all([
                User.find({ newsletterSubscription: true }).select('email'),
                Lead.find({ newsletterSubscription: true }).select('email'),
                Booking.find({ newsletterSubscription: true }).select('userDetails.email'),
                Order.find({ newsletterSubscription: true }).select('userDetails.email')
            ]);

            users.forEach(u => { if (u.email) emails.add(u.email.toLowerCase().trim()); });
            leads.forEach(l => { if (l.email) emails.add(l.email.toLowerCase().trim()); });
            bookings.forEach(b => { if (b.userDetails?.email) emails.add(b.userDetails.email.toLowerCase().trim()); });
            orders.forEach(o => { if (o.userDetails?.email) emails.add(o.userDetails.email.toLowerCase().trim()); });

            const recipientEmails = Array.from(emails);
            console.log(`[Newsletter Cron] Found ${recipientEmails.length} unique subscribers.`);

            if (recipientEmails.length === 0) return;

            // 3. Configure Transporter
            const smptUser = process.env.BLAST_MAIL_USER;
            const smtpPass = process.env.BLAST_MAIL_PASS;

            if (!smptUser || !smtpPass) {
                console.error('[Newsletter Cron] SMTP Config missing.');
                return;
            }

            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user: smptUser, pass: smtpPass }
            });

            // 4. Send Emails in Batches
            let successCount = 0;
            let failCount = 0;
            const BATCH_SIZE = 10;

            // Prepare dynamic content for each send
            let pamphletUrl = newsletter.pamphletUrl;
            let baseAttachments = [];

            if (pamphletUrl.startsWith('/images/')) {
                const filename = path.basename(pamphletUrl);
                const localFilePath = path.join(__dirname, '../public', pamphletUrl);
                
                if (fs.existsSync(localFilePath)) {
                    baseAttachments.push({
                        filename: filename,
                        path: localFilePath,
                        cid: 'pamphlet'
                    });
                    pamphletUrl = 'cid:pamphlet';
                } else {
                    const backendUrl = process.env.BACKEND_URL || 'https://namandarshan.com';
                    pamphletUrl = `${backendUrl}${pamphletUrl}`;
                }
            }

            // Always attach logo as CID
            const logoPath = path.join(__dirname, '../public/images/logo.png');
            if (fs.existsSync(logoPath)) {
                baseAttachments.push({
                    filename: 'logo.png',
                    path: logoPath,
                    cid: 'logo'
                });
            }

            for (let i = 0; i < recipientEmails.length; i += BATCH_SIZE) {
                const batch = recipientEmails.slice(i, i + BATCH_SIZE);
                await Promise.all(batch.map(async (email) => {
                    try {
                        const htmlContent = generateNewsletterHtml(pamphletUrl, email);
                        await transporter.sendMail({
                            from: `"Naman Darshan" <${smptUser}>`,
                            to: email,
                            subject: newsletter.title,
                            html: htmlContent,
                            attachments: baseAttachments
                        });
                        successCount++;
                    } catch (err) {
                        console.error(`[Newsletter Cron] Failed to send to ${email}:`, err);
                        failCount++;
                    }
                }));
                // Wait 1 second between batches
                if (i + BATCH_SIZE < recipientEmails.length) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }
            }

            // 5. Update Newsletter Status
            newsletter.status = 'sent';
            newsletter.sentAt = new Date();
            newsletter.stats = {
                totalSent: recipientEmails.length,
                successCount,
                failCount
            };
            await newsletter.save();

            console.log(`[Newsletter Cron] Finished. Sent: ${successCount}, Failed: ${failCount}`);

        } catch (error) {
            console.error('[Newsletter Cron] Critical Error:', error);
        }
    }, {
        timezone: "Asia/Kolkata" // Set to Indian Standard Time
    });

    console.log('[Newsletter Cron] Weekly Monday 8:00 AM schedule registered.');
};

module.exports = { startNewsletterCron };
