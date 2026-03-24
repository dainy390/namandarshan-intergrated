const express = require('express');
const router = express.Router();
const Temple = require('../models/Temple');
const mongoose = require('mongoose');

// Fallback Data (In-Memory)
const SEED_DATA = [
    {
        id: 1,
        id: 1,
        name: "Kedarnath Dham",
        slug: "kedarnath-dham-temple",
        location: "Uttarakhand",
        description: "One of the most sacred Shiva temples in the Himalayas, part of the Char Dham Yatra.",
        image: "/assets/kedarnath.jpg",
        historyArchitectureDesc: "Kedarnath Temple is a masterpiece of ancient architecture, built with massive stone slabs on a large rectangular platform. The temple's origins are linked to the Pandavas from the Mahabharata, who sought Lord Shiva's blessings to atone for their sins.",
        historyArchitectureImage: "/assets/kedarnath.jpg",
        religiousSignificanceDesc: "As one of the twelve Jyotirlingas, Kedarnath holds immense spiritual power. It is believed that praying here leads to 'Moksha' or liberation. The temple remains closed during winters due to heavy snowfall, making the pilgrimage a test of devotion.",
        religiousSignificanceImage: "/assets/hero-aarti.jpg",
        festivalCelebrationsDesc: "Here the festivals celebrated are Janmashtami, Sharad Purnima, Diwali, Holi, Annakut Utsav, Rath Yatra",
        festivalCelebrationsImage: "/assets/mathura.jpg",
        surroundingsDesc: "Basukinath Temple : Located about 43 km from Deoghar, it is dedicated to Lord Shiva and is a significant pilgrimage site.\nNaulakha Mandir : A prominent temple dedicated to Lord Hanuman, offering panoramic views of Ayodhya.\nTrikuta Parvat : A hill with temples dedicated to different deities, providing a panoramic view of the surrounding region.\nShiv Ganga : A natural spring believed to have medicinal properties, attracting visitors seeking its therapeutic benefits.\nPagla Baba Ashram : A tranquil ashram where devotees can engage in prayers and experience spiritual solace.",
        faqs: [
            {
                question: "What is Baidyanath Temple famous for?",
                answer: "The Baidyanath Temple is one of the twelve Jyotirlingas, the most sacred abodes of Shiva. It is located in Deoghar in the Indian state of Jharkhand. The temple is also known as Baba Baidyanath Dham."
            },
            {
                question: "When was the Baidyanath Temple built?",
                answer: "The current temple complex was built in 1596 by Puran Mal, an ancestor of the Maharaja of Gidhaur. However, the site has been a place of worship for centuries."
            },
            {
                question: "What is the significance of the Baidyanath Temple?",
                answer: "It is believed that Ravana worshipped Lord Shiva here to get the boon of invincibility. The temple is a significant pilgrimage site, especially during the Shravan month."
            }
        ],
        entryFee: "Free for general darshan. Special pooja charges apply.",
        darshanTimings: "04:00 AM - 09:00 PM",
        address: "Kedarnath, Rudraprayag District, Uttarakhand, India",
        notableEvents: "2013 Flash Floods: The temple miraculous survived the devastating floods.",
        connectivity: "Nearest Airport: Jolly Grant Airport, Dehradun (239 km). Nearest Railway Station: Rishikesh (221 km). Road: Connected via NH-109."
    },
    {
        id: 2,
        id: 2,
        name: "Badrinath Dham",
        slug: "badrinath-dham-temple",
        location: "Uttarakhand",
        description: "A holy shrine dedicated to Lord Vishnu, nestled in the Garhwal hill tracks.",
        image: "/assets/badrinath.jpg"
    },
    {
        id: 3,
        id: 3,
        name: "Shri Ram Janmabhoomi",
        slug: "ram-mandir-temple",
        location: "Ayodhya",
        description: "The birthplace of Lord Rama, a site of immense spiritual significance for millions.",
        image: "/assets/ayodhya.jpg"
    },
    {
        id: 4,
        id: 4,
        name: "Banke Bihari",
        slug: "banke-bihari-temple",
        location: "Vrindavan",
        description: "Famous Krishna temple known for its unique distinct style of seva and devotion.",
        image: "/assets/vrindavan.jpg"
    },
    {
        id: 5,
        id: 5,
        name: "Kashi Vishwanath",
        slug: "kashi-vishwanath-temple",
        location: "Varanasi",
        description: "One of the twelve Jyotirlingas, the holiest of Shiva temples on the banks of the Ganges.",
        image: "/assets/hero-aarti.jpg"
    },
    {
        id: 6,
        name: "Somnath Temple",
        slug: "somnath-temple",
        location: "Gujarat",
        description: "The first among the twelve Aadi Jyotirlingas of India, a symbol of eternal faith.",
        image: "/assets/hero-aarti.jpg"
    },
    {
        id: 7,
        name: "Sri Venkateswara Swami Temple",
        slug: "tirupati-balaji-temple",
        location: "Tirumala, Andhra Pradesh",
        description: "The richest and most visited temple in the world, dedicated to Lord Venkateswara.",
        image: "/assets/hero-aarti.jpg"
    },
    {
        id: 8,
        name: "Meenakshi Amman Temple",
        slug: "meenakshi-temple",
        location: "Madurai, Tamil Nadu",
        description: "A historic Hindu temple located on the southern bank of the Vaigai River.",
        image: "/assets/hero-aarti.jpg"
    },
    {
        id: 9,
        name: "Mata Vaishno Devi",
        slug: "vaishno-devi-temple",
        location: "Katra, Jammu and Kashmir",
        description: "The holy cave shrine of Mata Vaishno Devi, located in the Trikuta Mountains.",
        image: "/assets/kedarnath.jpg"
    }
];

// Helper to check if DB is ready with wait logic
const ensureDbConnected = async () => {
    if (mongoose.connection.readyState === 1) return true;

    // If connecting (2), wait a bit
    if (mongoose.connection.readyState === 2) {
        console.log("Database connecting... waiting...");
        for (let i = 0; i < 10; i++) { // Wait up to 5 seconds
            await new Promise(resolve => setTimeout(resolve, 500));
            if (mongoose.connection.readyState === 1) {
                console.log("Database connected!");
                return true;
            }
        }
    }
    return false;
};

// Get all temples
router.get('/', async (req, res) => {
    try {
        const isConnected = await ensureDbConnected();
        if (!isConnected) {
            console.log(`Database not ready (State: ${mongoose.connection.readyState}), serving fallback data`);
            return res.json(SEED_DATA);
        }

        // Fetch all temples without strict timeout and with high limit
        let temples = await Temple.find().sort({ id: 1 }).limit(1000);

        if (!temples || temples.length === 0) {
            console.log('No data in DB. Auto-seeding is DISABLED.');
            return res.json(SEED_DATA);
        }

        // Auto-Seed Missing Temples (hardcoded check removed for brevity/robustness if needed, but keeping logic)
        const missingIds = [7, 8, 9];
        const existingIds = temples.map(t => t.id);
        const toAdd = SEED_DATA.filter(t => missingIds.includes(t.id) && !existingIds.includes(t.id));

        if (toAdd.length > 0) {
            console.log(`Auto-seeding ${toAdd.length} missing temples...`);
            await Temple.insertMany(toAdd);
            // Re-fetch 
            temples = await Temple.find().sort({ id: 1 }).limit(1000);
        }

        // Ensure all temples have a slug (names might be old data)
        const templesWithSlugs = temples.map(t => {
            const templeObj = t.toObject ? t.toObject() : t;
            if (!templeObj.slug) {
                templeObj.slug = templeObj.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') + '-temple';
            }
            if (templeObj.slug && !templeObj.slug.endsWith('-temple')) {
                templeObj.slug += '-temple';
            }
            return templeObj;
        });

        res.json(templesWithSlugs);
    } catch (err) {
        console.error('Error fetching temples:', err.message);
        console.log('Serving fallback data due to error');
        res.json(SEED_DATA);
    }
});

// Get single temple by ID or Slug
router.get('/:idOrSlug', async (req, res) => {
    const param = req.params.idOrSlug;
    const isId = /^\d+$/.test(param);

    try {
        let query;
        if (isId) {
            query = { id: parseInt(param) };
        } else {
            const possibleSlugs = [param];
            if (param.endsWith('-temple')) possibleSlugs.push(param.replace(/-temple$/, ''));
            else possibleSlugs.push(param + '-temple');
            query = { slug: { $in: possibleSlugs } };
        }

        const isConnected = await ensureDbConnected();

        // 1. If DB not connected, use fallback
        if (!isConnected) {
            const temple = SEED_DATA.find(t => {
                if (isId) return t.id === parseInt(param);
                return t.slug === param || t.slug === param.replace(/-temple$/, '') || t.slug === param + '-temple';
            });
            if (!temple) return res.status(404).json({ message: 'Temple not found' });
            return res.json(temple);
        }

        // 2. DB Connected. Fetch from DB.
        const temple = await Temple.findOne(query).maxTimeMS(2000);

        if (!temple) {
            console.warn(`[GET] Temple ${param} not found in DB. Checking SEED_DATA for hybrid state...`);
            // OPTIONAL: If checking "hybrid" state where some data is only in seed.
            // But usually we want DB to be source of truth.
            // If we fall back here, we might show OLD data instead of 404. 
            // Better to show what is in DB if connected.
            // However, for safety in this specific project context where data might be mixed:
            const fallbackTemple = SEED_DATA.find(t => {
                if (isId) return t.id === parseInt(param);
                return t.slug === param || t.slug === param.replace(/-temple$/, '') || t.slug === param + '-temple';
            });
            if (fallbackTemple) {
                console.log(`[GET] Found in SEED_DATA. Returning fallback.`);
                return res.json(fallbackTemple);
            }
            return res.status(404).json({ message: 'Temple not found' });
        }
        res.json(temple);
    } catch (err) {
        console.error('Error fetching temple:', err.message);
        // Fallback checks on error
        const temple = SEED_DATA.find(t => {
            if (isId) return t.id === parseInt(param);
            return t.slug === param || t.slug === param.replace(/-temple$/, '') || t.slug === param + '-temple';
        });
        if (!temple) return res.status(404).json({ message: 'Temple not found' });
        res.json(temple);
    }
});

// Seed Database
router.post('/seed', async (req, res) => {
    console.log("Seeding database...");
    try {
        const isConnected = await ensureDbConnected();
        if (!isConnected) {
            return res.status(503).json({ message: 'Database not connected, cannot seed.' });
        }
        // Clear existing data to avoid duplicates with same ID
        await Temple.deleteMany({});
        await Temple.insertMany(SEED_DATA);
        res.status(201).json(SEED_DATA);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Add new temple
router.post('/', async (req, res) => {
    try {
        const baseSlug = req.body.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
        const slug = baseSlug.endsWith('-temple') ? baseSlug : baseSlug + '-temple';

        const isConnected = await ensureDbConnected();
        if (!isConnected) {
            console.log('Database not ready, adding to fallback data');
            const lastId = SEED_DATA.length > 0 ? Math.max(...SEED_DATA.map(t => t.id)) : 0;
            const newId = lastId + 1;

            const newTemple = {
                id: newId,
                slug: slug,
                ...req.body,
                createdAt: new Date(),
                updatedAt: new Date()
            };

            SEED_DATA.push(newTemple);
            return res.status(201).json(newTemple);
        }

        // Auto-increment ID simplified
        const lastTemple = await Temple.findOne().sort({ id: -1 });
        const newId = lastTemple ? lastTemple.id + 1 : 1;

        const newTemple = new Temple({
            id: newId,
            slug: slug,
            ...req.body
        });

        const savedTemple = await newTemple.save();
        res.status(201).json(savedTemple);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update temple
router.put('/:id', async (req, res) => {
    const templeId = parseInt(req.params.id);
    console.log(`[PUT] Updating temple ${templeId}`);

    try {
        const isConnected = await ensureDbConnected();

        // 1. If DB is clearly NOT connected (and didn't connect after wait), use fallback
        if (!isConnected) {
            console.warn(`[PUT] DB not connected. Falling back to in-memory update for ID ${templeId}`);
            const index = SEED_DATA.findIndex(t => t.id === templeId);
            if (index !== -1) {
                SEED_DATA[index] = { ...SEED_DATA[index], ...req.body };
                // Ensure ID persistence
                SEED_DATA[index].id = templeId;
                return res.json(SEED_DATA[index]);
            }
            return res.status(404).json({ message: 'Temple not found in fallback data' });
        }

        // 2. DB IS Connected. We must operate on DB. 
        // Use upsert: true to create the document if it doesn't exist (e.g. was only in seed data before)

        console.log(`[PUT] DB Connected. executing findOneAndUpdate (upsert: true) for ID: ${templeId}`);

        const updateData = { ...req.body };

        // Ensure slug exists
        if (!updateData.slug && updateData.name) {
            const base = updateData.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            updateData.slug = base.endsWith('-temple') ? base : base + '-temple';
        }

        const temple = await Temple.findOneAndUpdate(
            { id: templeId },
            updateData,
            { new: true, upsert: true } // CRITICAL: Create if missing!
        );

        console.log(`[PUT] Successfully updated/upserted temple ${templeId}`);
        res.json(temple);

    } catch (err) {
        console.error("[PUT] Error:", err);
        res.status(400).json({ message: err.message });
    }
});

// Delete temple
router.delete('/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        const isConnected = await ensureDbConnected();
        if (!isConnected) {
            const index = SEED_DATA.findIndex(t => t.id === id);
            if (index === -1) return res.status(404).json({ message: 'Temple not found in fallback data' });

            SEED_DATA.splice(index, 1);
            return res.json({ message: 'Temple deleted from fallback data' });
        }

        const temple = await Temple.findOneAndDelete({ id: id });
        if (!temple) {
            // Try fallback
            const index = SEED_DATA.findIndex(t => t.id === id);
            if (index !== -1) {
                SEED_DATA.splice(index, 1);
                return res.json({ message: 'Temple deleted from fallback data' });
            }
            return res.status(404).json({ message: 'Temple not found' });
        }
        res.json({ message: 'Temple deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
