
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, 'server', '.env') });
const nodemailer = require('nodemailer');

async function verifySMTP() {
    console.log('Testing SMTP Configuration...');
    const user = process.env.BLAST_MAIL_USER;
    const pass = process.env.BLAST_MAIL_PASS;

    console.log('User:', user);
    console.log('Pass:', pass ? '******' : 'MISSING');

    if (!user || !pass) {
        console.error('Missing credentials in .env');
        return;
    }

    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: user,
            pass: pass,
        },
    });

    try {
        console.log('Verifying connection...');
        await transporter.verify();
        console.log('✅ Connection verified successfully');

        console.log('Sending test email...');
        const info = await transporter.sendMail({
            from: user,
            to: user, // Send to self
            subject: 'SMTP Test',
            text: 'If you see this, SMTP is working.',
        });
        console.log('✅ Test email sent:', info.messageId);
    } catch (error) {
        console.error('❌ SMTP Error:', error);
    }
}

verifySMTP();
