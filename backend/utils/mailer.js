const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
try {
    transporter.verify(function (error, success) {
        if (error) {
            console.error("Email server connection error:", error);
        } else {
            console.log("Email server is ready to take our messages");
        }
    });
} catch (error) {
    console.error("Transporter verification failed synchronously:", error);
}
const sendEmail = async (to, subject, html, attachments = []) => {
    const mailOptions = {
        from: `"Namandarshan" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
        attachments
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};

const sendBookingConfirmation = async (booking) => {
    const userEmail = booking.userDetails?.email;
    const adminEmail = "aditya.isadkar@webisdom.com, shubham.kumar@webisdom.com, sales@namandarshan.com, atharv.kumar@webisdom.com, amardeep.bajpai@webisdom.com";

    // --- Dynamic Subject & Body based on Booking Type ---
    let userSubject, userHtml, adminSubject, adminTitle;

    if (booking.type === 'international_inquiry') {
        // --- INQUIRY TEMPLATE ---
        userSubject = `Inquiry Received: ${booking.serviceName} - Naman International`;
        userHtml = `
            <div style="font-family: Arial, sans-serif; color: #333;">
                <h1 style="color: #FF8C00;">Namaste, ${booking.userDetails?.name || 'Devotee'}! 🙏</h1>
                <p>Thank you for inquiring about <strong>${booking.serviceName}</strong>.</p>
                <p>We have received your request and our team will get back to you shortly via WhatsApp or Email.</p>
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 5px solid #FF8C00;">
                    <p><strong>Inquiry For:</strong> ${booking.serviceName}</p>
                    <p><strong>Your Message:</strong> ${booking.bookingDetails?.message || 'No specific message'}</p>
                </div>
                <p>For urgent queries contact +91 93119 73199</p>
                <div style="margin-top: 30px; text-align: center;">
                    <a href="https://namandarshan.com/referral" target="_blank" style="text-decoration: none;">
                        <img src="https://api.namandarshan.com/images/referral-banner.png" alt="Refer and Earn! Share Naman with your friends & reward them!" style="max-width: 100%; height: auto; border-radius: 8px; border: 1px solid #eee;" />
                        <p style="color: #FF8C00; font-weight: bold; margin-top: 10px; font-size: 16px;">Click here to Refer and Earn!</p>
                    </a>
                </div>
            </div>
        `;

        adminSubject = `New International Inquiry: ${booking.serviceName}`;
        adminTitle = "New Inquiry Received";

    } else {
        // --- STANDARD BOOKING TEMPLATE ---
        userSubject = `Booking Accepted: ${booking.serviceName} - Naman VIP Darshan`;
        userHtml = `
            <div style="font-family: Arial, sans-serif; color: #333;">
                <h1 style="color: #FF8C00;">Namaste, ${booking.userDetails?.name || 'Devotee'}! 🙏</h1>
                <p>Your request for <strong>${booking.serviceName}</strong> has been successfully received and accepted.</p>
                <p>Our team will contact you shortly on your WhatsApp number provided: <strong>${booking.userDetails?.whatsapp || booking.userDetails?.mobile}</strong>.</p>
                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; border-left: 5px solid #FF8C00;">
                    <p><strong>Service:</strong> ${booking.serviceName}</p>
                    <p><strong>Status:</strong> Pending Confirmation</p>
                </div>
                <p>For any queries contact +91 93119 73199</p>
                <p>Thank you for choosing Naman VIP Darshan.</p>
                <div style="margin-top: 30px; text-align: center;">
                    <a href="https://namandarshan.com/referral" target="_blank" style="text-decoration: none;">
                        <img src="https://api.namandarshan.com/images/referral-banner.png" alt="Refer and Earn! Share Naman with your friends & reward them!" style="max-width: 100%; height: auto; border-radius: 8px; border: 1px solid #eee;" />
                        <p style="color: #FF8C00; font-weight: bold; margin-top: 10px; font-size: 16px;">Click here to Refer and Earn!</p>
                    </a>
                </div>
            </div>
        `;

        adminSubject = `New Booking Request: ${booking.serviceName}`;
        adminTitle = "New Service Request Received";
    }

    if (!userEmail) {
        console.log("No user email provided, skipping confirmation email.");
    } else {
        await sendEmail(userEmail, userSubject, userHtml).catch(err => console.error("Failed to send user email:", err));
    }

    // Email to Admin
    const adminHtml = `
        <div style="font-family: Arial, sans-serif;">
            <h2>${adminTitle}</h2>
            <table style="width: 100%; border-collapse: collapse;">
                <tr style="background-color: #f2f2f2;">
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>Type</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${booking.type}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>Service Name</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${booking.serviceName}</td>
                </tr>
                <tr style="background-color: #f2f2f2;">
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>User Name</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${booking.userDetails?.name}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>WhatsApp/Mobile</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${booking.userDetails?.whatsapp || booking.userDetails?.mobile}</td>
                </tr>
                <tr style="background-color: #f2f2f2;">
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>Email</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${booking.userDetails?.email || 'N/A'}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>Details</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">
                        <div style="font-family: inherit;">
                            ${Object.entries(booking.bookingDetails || {})
                                .filter(([key, val]) => val && String(val).trim() !== '')
                                .map(([key, val]) => {
                                    const formattedKey = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
                                    const formattedVal = String(val).replace(/\n/g, '<br/>');
                                    return `<p style="margin: 15px 0;"><strong>${formattedKey}:</strong><br/>${formattedVal}</p>`;
                                }).join('') || 'No extra details provided.'}
                        </div>
                    </td>
                </tr>
            </table>
        </div>
    `;
    await sendEmail(adminEmail, adminSubject, adminHtml).catch(err => console.error("Failed to send admin email:", err));
};

const sendFeedbackEmail = async (booking) => {
    const userEmail = booking.userDetails?.email;
    if (!userEmail) return;

    const userSubject = `How was your experience? - Naman VIP Darshan`;
    const userHtml = `
        <div style="font-family: Arial, sans-serif; color: #333;">
            <h1 style="color: #FF8C00;">Namaste, ${booking.userDetails?.name || 'Devotee'}! 🙏</h1>
            <p>Thank you for choosing Naman VIP Darshan for your spiritual journey to <strong>${booking.serviceName}</strong>.</p>
            <p>Your trip has been marked as completed. We continuously strive to make every devotee's darshan experience divine and hassle-free.</p>
            <p><strong>We would love to hear your feedback!</strong> Please reply directly to this email with your thoughts or a rating out of 5 stars.</p>
            <br/>
            <p>For any further assistance, feel free to contact +91 93119 73199.</p>
            <div style="margin-top: 30px; text-align: center;">
                <a href="https://namandarshan.com/referral" target="_blank" style="text-decoration: none;">
                    <img src="https://api.namandarshan.com/images/referral-banner.png" alt="Refer and Earn! Share Naman with your friends & reward them!" style="max-width: 100%; height: auto; border-radius: 8px; border: 1px solid #eee;" />
                    <p style="color: #FF8C00; font-weight: bold; margin-top: 10px; font-size: 16px;">Click here to Refer and Earn!</p>
                </a>
            </div>
        </div>
    `;

    await sendEmail(userEmail, userSubject, userHtml).catch(err => console.error("Failed to send feedback email:", err));
};

const sendFormDumpEmail = async (dumpData) => {
    const adminEmail = "aditya.isadkar@webisdom.com, shubham.kumar@webisdom.com, sales@namandarshan.com, atharv.kumar@webisdom.com, amardeep.bajpai@webisdom.com";
    const statusLabel = dumpData.status === 'abandoned' ? 'Abandoned' : 'Active (In-Progress)';
    const adminSubject = `Form ${statusLabel}: ${dumpData.formType} - ${dumpData.serviceName || 'N/A'}`;

    const formDataHtml = Object.entries(dumpData.formData || {})
        .filter(([key, val]) => val && String(val).trim() !== '')
        .map(([key, val]) => {
            const formattedKey = key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1');
            return `
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>${formattedKey}</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${val}</td>
                </tr>
            `;
        }).join('');

    const adminHtml = `
        <div style="font-family: Arial, sans-serif;">
            <h2 style="color: #FF8C00;">Abandoned Form Alert</h2>
            <p>A user started filling out a form but did not complete it.</p>
            <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr style="background-color: #f2f2f2;">
                    <td style="padding: 10px; border: 1px solid #ddd; width: 30%;"><strong>Form Type</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${dumpData.formType}</td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>Service Name</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${dumpData.serviceName || 'N/A'}</td>
                </tr>
                <tr style="background-color: #f2f2f2;">
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>Page URL</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;"><a href="${dumpData.pageUrl}" target="_blank">${dumpData.pageUrl}</a></td>
                </tr>
                <tr>
                    <td style="padding: 10px; border: 1px solid #ddd;"><strong>Timestamp</strong></td>
                    <td style="padding: 10px; border: 1px solid #ddd;">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
                </tr>
            </table>
            
            <h3 style="margin-top: 25px; color: #333;">Data Entered</h3>
            <table style="width: 100%; border-collapse: collapse;">
                ${formDataHtml || '<tr><td style="padding: 10px; border: 1px solid #ddd;">No data available</td></tr>'}
            </table>
        </div>
    `;

    await sendEmail(adminEmail, adminSubject, adminHtml).catch(err => console.error("Failed to send form dump email:", err));
};

const sendKundaliEmail = async (email, name, kundaliData, pdfBase64 = null) => {
    if (!email) return;

    const userSubject = `Your Free Vedic AI Kundali is Ready - NamanDarshan`;

    // We get ascendant report since it's the core personality reading
    // The frontend sends the full data object, but let's safely access properties
    const rashi = kundaliData.moonSign !== undefined ? kundaliData.moonSign : 'Unknown';
    const lagna = kundaliData.ascendant !== undefined ? kundaliData.ascendant : 'Unknown';

    const userHtml = `
        <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; line-height: 1.6;">
            <div style="text-align: center; margin-bottom: 20px;">
                <h1 style="color: #FF8C00; margin-bottom: 5px;">Namaste, ${name || 'Devotee'}! 🙏</h1>
                <p style="font-size: 16px; color: #555;">Your personalized AI-generated Vedic Kundali report is ready.</p>
            </div>

            <div style="background-color: #fffaf0; padding: 20px; border-radius: 8px; border: 1px solid #ffe4b5; margin-bottom: 25px;">
                <h3 style="color: #FF8C00; margin-top: 0; border-bottom: 1px solid #ffe4b5; padding-bottom: 10px;">🌟 Key Astrological Details</h3>
                <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                        <td style="padding: 8px 0; border-bottom: 1px dashed #eedcc0;"><strong>Birth Date & Time:</strong></td>
                        <td style="padding: 8px 0; border-bottom: 1px dashed #eedcc0; text-align: right;">${kundaliData.birthDetails?.date || 'N/A'} at ${kundaliData.birthDetails?.time || 'N/A'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; border-bottom: 1px dashed #eedcc0;"><strong>Birth Place:</strong></td>
                        <td style="padding: 8px 0; border-bottom: 1px dashed #eedcc0; text-align: right;">${kundaliData.birthDetails?.place || 'N/A'}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; border-bottom: 1px dashed #eedcc0;"><strong>Ascendant (Lagna):</strong></td>
                        <td style="padding: 8px 0; border-bottom: 1px dashed #eedcc0; text-align: right;">Sign ${lagna}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0;"><strong>Moon Sign (Rashi):</strong></td>
                        <td style="padding: 8px 0; text-align: right;">Sign ${rashi}</td>
                    </tr>
                </table>
            </div>

            <div style="text-align: center; margin: 30px 0;">
                <p style="margin-bottom: 15px;">To view your detailed planetary positions, Vimshottari Dasha, Yogas, Dosha analysis, and gemstone recommendations, please visit the portal.</p>
                <a href="https://namandarshan.com/ai-kundali" style="background-color: #FF8C00; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; display: inline-block;">Generate Another Kundali</a>
            </div>

            <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; text-align: center; font-size: 12px; color: #888;">
                <p>NamanDarshan Diagnostics - Premium Vedic Jyotish<br/>For any queries regarding services, contact +91 93119 73199</p>
            </div>
        </div>
    `;

    const attachments = [];
    if (pdfBase64) {
        // Just the base64 content, removing any 'data:application/pdf;base64,' prefix if present
        const base64Content = pdfBase64.includes('base64,') ? pdfBase64.split('base64,')[1] : pdfBase64;
        attachments.push({
            filename: `Kundali_Report_${name ? name.replace(/\s+/g, '_') : 'vedic_kundali'}.pdf`,
            content: base64Content,
            encoding: 'base64'
        });
    }

    await sendEmail(email, userSubject, userHtml, attachments).catch(err => console.error("Failed to send Kundali email:", err));
};

module.exports = { sendEmail, sendBookingConfirmation, sendFeedbackEmail, sendFormDumpEmail, sendKundaliEmail };
