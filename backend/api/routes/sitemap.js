const express = require('express');
const router = express.Router();
const Temple = require('../models/Temple');
const Puja = require('../models/Puja');
const Darshan = require('../models/Darshan');
const Prasadam = require('../models/Prasadam');
const Chadhava = require('../models/Chadhava');

const BASE_URL = 'https://namandarshan.com';

const staticPages = [
    { url: '/', priority: '1.0' },
    { url: '/exclusive-temple-darshan-packeges', priority: '0.8' },
    { url: '/ai-yatra-planner', priority: '0.8' },
    { url: '/about-us', priority: '0.7' },
    { url: '/gallery', priority: '0.6' },
    { url: '/referral', priority: '0.5' },
    { url: '/news-events', priority: '0.6' },
    { url: '/mahashivratari', priority: '0.8' },
    { url: '/yatra', priority: '0.9' },
    { url: '/shirdi-yatra', priority: '0.8' },
    { url: '/char-dham-yatra', priority: '0.8' },
    { url: '/kedarnath-yatra', priority: '0.8' },
    { url: '/ayodhya-yatra', priority: '0.8' },
    { url: '/vrindavan-yatra', priority: '0.8' },
    { url: '/jagannath-yatra', priority: '0.8' },
    { url: '/temples', priority: '0.9' },
    { url: '/international-temples', priority: '0.9' },
    { url: '/darshan', priority: '0.9' },
    { url: '/puja', priority: '0.9' },
    { url: '/prasadam', priority: '0.9' },
    { url: '/chadhava', priority: '0.9' },
    { url: '/astro-naman', priority: '0.8' },
    { url: '/vedic-consultants', priority: '0.8' },
    { url: '/live-darshan', priority: '0.8' },
    { url: '/blogs', priority: '0.8' },
    { url: '/privacy-policy', priority: '0.3' },
    { url: '/terms-conditions', priority: '0.3' }
];

const hardcodedBlogs = [
    '/blogs/legend-of-kedarnath',
    '/blogs/mysteries-of-jagannath-puri',
    '/blog/shirdi-yatra',
    '/blog/kedarnath-temple-yatra-history-legend',
    '/blog/ram-mandir-ayodhya-history-darshan-guide',
    '/blog/tirupati-balaji-darshan-booking-laddu-mystery',
    '/blog/golden-temple-amritsar-history-langar-guide',
    '/blog/chardham-yatra-medical-tips-packing-guide',
    '/blog/kashi-vishwanath-moksha-ganga-aarti-guide',
    '/blog/mahakaleshwar-ujjain-jyotirlinga-bhasma-aarti',
    '/blog/shirdi-sai-baba-11-vachan-promises-meaning',
    '/blog/vedic-astrology-temple-remedies',
    '/blog/holi-2026-history-significance-rituals',
    '/blog/phag-nimantran-barsana-holi-guide',
    '/blog/laddu-mar-holi-barsana-guide',
    '/blog/lathmar-holi-barsana-2026-darshan-guide',
    '/blog/nandgaon-lathmar-holi-2026-darshan-guide',
    '/blog/rangbharni-ekadashi-vrindavan-2026-darshan-guide',
    '/blog/mathura-janmabhoomi-huranga-2026-darshan-guide',
    '/blog/chhadimar-holi-gokul-2026-darshan-guide-tips',
    '/blog/phalen-gaon-ki-holi-2026-fire-ritual-travel-guide-tips',
    '/blog/dauji-huranga-2026-baldeo-darshan-guide-tips',
    '/blog/sun-sign-vs-moon-sign-difference',
    '/blog/vedic-vs-western-astrology-difference'
];

router.get('/sitemap.xml', async (req, res) => {
    try {
        const [temples, pujas, darshans, prasadams, chadhavas] = await Promise.all([
            Temple.find({}, 'slug updated_at'),
            Puja.find({}, 'slug updated_at'),
            Darshan.find({}, 'slug updated_at'),
            Prasadam.find({}, 'slug updated_at'),
            Chadhava.find({}, 'slug updated_at')
        ]);

        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

        // Static Pages
        staticPages.forEach(page => {
            xml += `  <url><loc>${BASE_URL}${page.url}</loc><priority>${page.priority}</priority></url>\n`;
        });

        // Hardcoded Blogs
        hardcodedBlogs.forEach(blog => {
            xml += `  <url><loc>${BASE_URL}${blog}</loc><priority>0.7</priority></url>\n`;
        });

        // Dynamic Temples
        temples.forEach(item => {
            if (item.slug) {
                xml += `  <url><loc>${BASE_URL}/temples/${item.slug}</loc><priority>0.8</priority></url>\n`;
            }
        });

        // Dynamic Pujas
        pujas.forEach(item => {
            if (item.slug) {
                xml += `  <url><loc>${BASE_URL}/puja/${item.slug}</loc><priority>0.8</priority></url>\n`;
            }
        });

        // Dynamic Darshans
        darshans.forEach(item => {
            if (item.slug) {
                xml += `  <url><loc>${BASE_URL}/darshan/${item.slug}</loc><priority>0.8</priority></url>\n`;
            }
        });

        // Dynamic Prasadams
        prasadams.forEach(item => {
            if (item.slug) {
                xml += `  <url><loc>${BASE_URL}/prasadam/${item.slug}</loc><priority>0.8</priority></url>\n`;
            }
        });

        // Dynamic Chadhava
        chadhavas.forEach(item => {
            if (item.slug) {
                xml += `  <url><loc>${BASE_URL}/chadhava/${item.slug}</loc><priority>0.8</priority></url>\n`;
            }
        });

        xml += '</urlset>';

        res.header('Content-Type', 'application/xml');
        res.status(200).send(xml);
    } catch (error) {
        console.error('Sitemap generation error:', error);
        res.status(500).send('Error generating sitemap');
    }
});

module.exports = router;
