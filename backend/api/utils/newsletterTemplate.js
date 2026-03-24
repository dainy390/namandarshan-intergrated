const generateNewsletterHtml = (pamphletUrl, unsubscribeEmail) => {
    const logoUrl = 'cid:logo'; // Uses CID attachment for reliable loading in email clients
    const encodedEmail = encodeURIComponent(unsubscribeEmail);
    const baseUrl = process.env.BACKEND_URL || 'https://namandarshan.com';
    const unsubscribeUrl = `${baseUrl}/api/newsletter/unsubscribe/${encodedEmail}`;

    return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Naman Darshan Newsletter</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f4f4f4; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    <table border="0" cellpadding="0" cellspacing="0" width="100%">
        <tr>
            <td style="padding: 20px 0 30px 0;">
                <table align="center" border="0" cellpadding="0" cellspacing="0" width="600" style="border-collapse: collapse; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    <!-- Header Logo -->
                    <tr>
                        <td align="center" style="padding: 40px 0 30px 0;">
                            <img src="${logoUrl}" alt="Naman Darshan" width="200" style="display: block;" />
                            <p style="margin-top: 10px; color: #555; font-size: 14px; letter-spacing: 1px;">Guided Spiritual Journeys & Vedic Traditions</p>
                        </td>
                    </tr>
                    
                    <!-- Hero Image / Pamphlet -->
                    <tr>
                        <td align="center" style="padding: 0 20px;">
                            <img src="${pamphletUrl.startsWith('cid:') ? pamphletUrl : pamphletUrl}" alt="Divine Journey" width="100%" style="display: block; border-radius: 4px;" />
                        </td>
                    </tr>

                    <!-- CTA Button -->
                    <tr>
                        <td align="center" style="padding: 40px 0;">
                            <a href="https://namandarshan.com" target="_blank" style="background-color: #1a5276; color: #ffffff; padding: 15px 35px; text-decoration: none; font-weight: bold; border-radius: 5px; font-size: 18px;">Book Your Journey</a>
                        </td>
                    </tr>

                    <!-- Connect With Us Header -->
                    <tr>
                        <td align="center" style="padding: 20px 0 10px 0; border-top: 1px solid #eeeeee;">
                            <p style="font-weight: bold; color: #333; margin: 0;">Connect With Us</p>
                        </td>
                    </tr>

                    <!-- Social Icons -->
                    <tr>
                        <td align="center" style="padding: 10px 0 30px 0;">
                            <table border="0" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding: 0 10px;">
                                        <a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank"><img src="https://cdn-icons-png.flaticon.com/512/124/124010.png" width="30" height="30" alt="FB"></a>
                                    </td>
                                    <td style="padding: 0 10px;">
                                        <a href="https://www.instagram.com/namandarshanofficial/" target="_blank"><img src="https://cdn-icons-png.flaticon.com/512/2111/2111463.png" width="30" height="30" alt="IG"></a>
                                    </td>
                                    <td style="padding: 0 10px;">
                                        <a href="https://www.youtube.com/@Naman.Darshan" target="_blank"><img src="https://cdn-icons-png.flaticon.com/512/1384/1384060.png" width="30" height="30" alt="YT"></a>
                                    </td>
                                    <td style="padding: 0 10px;">
                                        <a href="https://www.linkedin.com/company/naman-darshan/" target="_blank"><img src="https://cdn-icons-png.flaticon.com/512/145/145807.png" width="30" height="30" alt="LI"></a>
                                    </td>
                                    <td style="padding: 0 10px;">
                                        <a href="https://wa.me/919311973199" target="_blank"><img src="https://cdn-icons-png.flaticon.com/512/733/733585.png" width="30" height="30" alt="WA"></a>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Footer Info -->
                    <tr>
                        <td style="padding: 30px; background-color: #f9f9f9; color: #777; font-size: 12px; line-height: 1.6;">
                            <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                <tr>
                                    <td>
                                        <p style="margin: 5px 0;">🌐 Website: <a href="https://namandarshan.com" style="color: #1a5276; text-decoration: none;">namandarshan.com</a></p>
                                        <p style="margin: 5px 0;">📞 WhatsApp: <a href="tel:+919311973199" style="color: #1a5276; text-decoration: none;">+91 93119 73199</a></p>
                                        <p style="margin: 5px 0;">📧 Support: <a href="mailto:sales@namandarshan.com" style="color: #1a5276; text-decoration: none;">sales@namandarshan.com</a></p>
                                    </td>
                                </tr>
                                <tr>
                                    <td align="center" style="padding-top: 20px;">
                                        <p>You received this email because you signed up on Naman Darshan. 
                                        <a href="${unsubscribeUrl}" style="color: #d9534f; text-decoration: underline;">Unsubscribe</a></p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
    `;
};

module.exports = { generateNewsletterHtml };
