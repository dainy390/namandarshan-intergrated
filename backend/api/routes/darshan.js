const express = require('express');
const router = express.Router();
const Darshan = require('../models/Darshan');
const mongoose = require('mongoose');

// Merged Seed Data
const SEED_DATA = [
    {
        id: 1,
        id: 1,
        name: "Kedarnath Dham",
        slug: "kedarnath-dham-vipdarshan",
        location: "Uttarakhand",
        description: "One of the most sacred Shiva temples in the Himalayas, part of the Char Dham Yatra.",
        image: "/assets/kedarnath.jpg",
        features: ["Helicopter Priority", "VIP Pooja Pass", "Personal Guide", "Warm Clothing Assistance"],
        historyArchitectureDesc: "Kedarnath Temple is a masterpiece of ancient architecture...",
        religiousSignificanceDesc: "As one of the twelve Jyotirlingas, Kedarnath holds immense spiritual power...",
        entryFee: "Free for general darshan.",
        darshanTimings: "04:00 AM - 09:00 PM"
    },
    {
        id: 2,
        id: 2,
        name: "Badrinath Dham",
        slug: "badrinath-dham-vipdarshan",
        location: "Uttarakhand",
        description: "A holy shrine dedicated to Lord Vishnu, nestled in the Garhwal hill tracks.",
        image: "/assets/badrinath.jpg",
        features: ["Maha Abhishek Booking", "Alaknanda Aarti", "VVIP Darshan", "Stay Arrangements"]
    },
    {
        id: 3,
        id: 3,
        name: "Shri Ram Janmabhoomi",
        slug: "ram-mandir-vipdarshan",
        location: "Ayodhya, UP",
        description: "The birthplace of Lord Rama, a site of immense spiritual significance for millions.",
        image: "/assets/ayodhya.jpg",
        features: ["Garbhagriha Direct Entry", "No Waiting Time", "Special Aarti Access", "Guide Assistance"],
        darshanTimings: "Daily Schedule\nOpen all day for devotees.",
        notableEvents: "Ram Navami is celebrated with great pomp."
    },
    {
        id: 4,
        id: 4,
        name: "Banke Bihari",
        slug: "banke-bihari-vipdarshan",
        location: "Vrindavan",
        description: "Famous Krishna temple known for its unique distinct style of seva and devotion.",
        image: "/assets/vrindavan.jpg",
        features: ["Phool Bangla Darshan", "Mangala Aarti", "VVIP Entry", "Prasad Service"]
    },
    {
        id: 5,
        id: 5,
        name: "Kashi Vishwanath",
        slug: "kashi-vishwanath-vipdarshan",
        location: "Varanasi, UP",
        description: "One of the twelve Jyotirlingas, the holiest of Shiva temples on the banks of the Ganges.",
        image: "/assets/hero-aarti.jpg",
        features: ["Sparsh Darshan", "Mangala Aarti Pass", "Rudrabhishek Puja", "VIP Gate Entry"]
    },
    {
        id: 6,
        id: 6,
        name: "Somnath Temple",
        slug: "somnath-temple-vipdarshan",
        location: "Gujarat",
        description: "The first among the twelve Aadi Jyotirlingas of India, a symbol of eternal faith.",
        image: "/assets/hero-aarti.jpg",
        features: ["Somnath Aarti", "Light & Sound Show VIP", "Abhishek Puja", "Sea View Stay"]
    },
    {
        id: 7,
        id: 7,
        name: "Mahakaleshwar Jyotirlinga",
        slug: "mahakaleshwar-vipdarshan",
        location: "Ujjain, MP",
        description: "Dedicated to Lord Shiva, famous for its Bhasma Aarti.",
        image: "/assets/badrinath.jpg",
        features: ["Bhasma Aarti Booking", "Jalabhishek Access", "Nandi Hall Seating", "Fast Track Entry"]
    },
    {
        id: 8,
        id: 8,
        name: "Dwarkadhish Temple",
        slug: "dwarkadhish-vipdarshan",
        location: "Dwarka, Gujarat",
        description: "Temple of Lord Krishna, the King of Dwarka.",
        image: "/assets/vrindavan.jpg",
        features: ["Private Darshan", "Dhija Arohan Ceremony", "Tulabhara Seva", "Personal Pandit"]
    },
    {
        id: 9,
        id: 9,
        name: "Mata Vaishno Devi",
        slug: "vaishno-devi-vipdarshan",
        location: "Katra, J&K",
        description: "The holy cave shrine of Mata Vaishno Devi.",
        image: "/assets/kedarnath.jpg",
        features: ["Helicopter Priority", "Atka Aarti Pass", "Battery Car Booking", "Bhawan VIP Gate"]
    },
    {
        id: 10,
        id: 10,
        name: "Tirupati Balaji",
        slug: "tirupati-balaji-vipdarshan",
        location: "Tirumala, AP",
        description: "The richest and most visited temple of Lord Venkateswara.",
        image: "/assets/hero-aarti.jpg",
        features: ["Suprabhatam Seva", "VIP Break Darshan", "Laddu Prasadam delivery", "Special Entry"]
    }
];

const isDbReady = () => mongoose.connection.readyState === 1;

// Get all darshans
router.get('/', async (req, res) => {
    try {
        if (!isDbReady()) return res.json(SEED_DATA);

        let darshans = await Darshan.find().sort({ id: 1 }).maxTimeMS(2000);

        if (!darshans || darshans.length === 0) {
            console.log('No Darshan data in DB. Auto-seeding is DISABLED to protect data.');
            // try {
            //     await Darshan.insertMany(SEED_DATA);
            //     darshans = await Darshan.find().sort({ id: 1 });
            // } catch (seedErr) {
            //     console.error("Darshan auto-seed failed:", seedErr);
            //     return res.json(SEED_DATA);
            // }
            // return res.json(SEED_DATA); // Return seed data without inserting? Or just empty?
            // User requested to NEVER seed. So we should probably just return empty or the seed data in-memory without saving.
            // "never seed the data to temple database because it removes all the data already updated"

            // Safe approach: Return SEED_DATA as fallback response but DO NOT save to DB.
            return res.json(SEED_DATA);
        }
        // Ensure all items have a slug (legacy data fix)
        const darshansWithSlugs = darshans.map(d => {
            const obj = d.toObject ? d.toObject() : d;
            if (!obj.slug) {
                obj.slug = obj.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '') + '-vipdarshan';
            }
            // Migrate legacy -darshan to -vipdarshan on the fly for display
            if (obj.slug && obj.slug.endsWith('-darshan')) {
                obj.slug = obj.slug.replace(/-darshan$/, '-vipdarshan');
            }
            if (obj.slug && !obj.slug.endsWith('-vipdarshan')) {
                obj.slug += '-vipdarshan';
            }
            return obj;
        });

        res.json(darshansWithSlugs);
    } catch (err) {
        console.error('Error fetching darshans:', err.message);
        res.json(SEED_DATA);
    }
});

// Get single darshan by ID or Slug
router.get('/:idOrSlug', async (req, res) => {
    const param = req.params.idOrSlug;
    const isId = /^\d+$/.test(param);

    try {
        let query;
        if (isId) {
            query = { id: parseInt(param) };
        } else {
            const possibleSlugs = [param];
            // Try with -vipdarshan
            if (param.endsWith('-vipdarshan')) possibleSlugs.push(param.replace(/-vipdarshan$/, ''));
            else possibleSlugs.push(param + '-vipdarshan');

            // Legacy support for -darshan
            if (param.endsWith('-darshan')) {
                const base = param.replace(/-darshan$/, '');
                possibleSlugs.push(base);
                possibleSlugs.push(base + '-vipdarshan');
            }
            else possibleSlugs.push(param + '-darshan');

            // Handle case where 'darshan' is part of the name but stripped in slug
            if (param.includes('-darshan-')) {
                possibleSlugs.push(param.replace('-darshan-', '-'));
            }

            query = { slug: { $in: possibleSlugs } };
        }

        if (!isDbReady()) {
            const item = SEED_DATA.find(t => {
                if (isId) return t.id === parseInt(param);
                // Check all variations
                const baseDarshan = param.endsWith('-darshan') ? param.replace(/-darshan$/, '') : param;
                const baseVip = param.endsWith('-vipdarshan') ? param.replace(/-vipdarshan$/, '') : param;

                // Extra check for "darshan" inside the name
                const strippedDarshan = param.replace(/-darshan/g, '').replace(/-+/g, '-');

                return t.slug === param ||
                    t.slug === param + '-vipdarshan' ||
                    t.slug === param.replace(/-vipdarshan$/, '') ||
                    t.slug === param + '-darshan' ||
                    t.slug === param.replace(/-darshan$/, '') ||
                    t.slug === baseDarshan + '-vipdarshan' ||
                    t.slug.includes(baseVip);
            });
            return item ? res.json(item) : res.status(404).json({ message: 'Darshan not found' });
        }

        let item = await Darshan.findOne(query).maxTimeMS(2000);

        // If not found, try a regex fuzzy search as a last resort
        if (!item && !isId) {
            const baseKeyword = param.replace(/-vipdarshan$/, '').replace(/-darshan$/, '');
            item = await Darshan.findOne({ slug: { $regex: baseKeyword, $options: 'i' } });
        }

        if (!item) {
            const fallback = SEED_DATA.find(t => {
                if (isId) return t.id === parseInt(param);
                const baseDarshan = param.endsWith('-darshan') ? param.replace(/-darshan$/, '') : param;
                const baseKeyword = param.replace(/-vipdarshan$/, '').replace(/-darshan$/, '');
                return t.slug === param ||
                    t.slug === param + '-vipdarshan' ||
                    t.slug === param.replace(/-vipdarshan$/, '') ||
                    t.slug === baseDarshan + '-vipdarshan' ||
                    t.slug === baseKeyword + '-vipdarshan';
            });
            return fallback ? res.json(fallback) : res.status(404).json({ message: 'Darshan not found' });
        }
        res.json(item);
    } catch (err) {
        console.error('Error fetching darshan:', err.message);
        const item = SEED_DATA.find(t => {
            if (isId) return t.id === parseInt(param);
            const baseDarshan = param.endsWith('-darshan') ? param.replace(/-darshan$/, '') : param;
            return t.slug === param ||
                t.slug === param + '-vipdarshan' ||
                t.slug === param.replace(/-vipdarshan$/, '') ||
                t.slug === baseDarshan + '-vipdarshan';
        });
        return item ? res.json(item) : res.status(404).json({ message: 'Darshan not found' });
    }
});

// Helper to escape regex special characters
const escapeRegex = (text) => text.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');

// Add new darshan
router.post('/', async (req, res) => {
    try {
        console.log("Creating Darshan with name:", req.body.name);
        console.log("RECEIVED BODY for CREATE:", JSON.stringify(req.body, null, 2)); // DEBUG LOG
        const nameToCheck = req.body.name ? req.body.name.trim() : "";

        // Check for duplicate name
        const existing = await Darshan.findOne({
            name: { $regex: new RegExp(`^${escapeRegex(nameToCheck)}$`, 'i') }
        });

        if (existing) {
            console.log("Duplicate found:", existing.name);
            return res.status(400).json({ message: "A Darshan with this name already exists." });
        }

        const lastItem = await Darshan.findOne().sort({ id: -1 });
        const newId = lastItem ? lastItem.id + 1 : 1;

        // Smarter slug generation
        let baseSlug = nameToCheck.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
        if (baseSlug.endsWith('-darshan')) {
            baseSlug = baseSlug.replace(/-darshan$/, '');
        }
        const slug = baseSlug.endsWith('-vipdarshan') ? baseSlug : baseSlug + '-vipdarshan';

        const newItem = new Darshan({
            id: newId,
            slug: slug,
            ...req.body,
            name: nameToCheck // save trimmed name
        });

        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (err) {
        console.error("Error creating darshan:", err);
        res.status(400).json({ message: err.message });
    }
});

// Update darshan
router.put('/:id', async (req, res) => {
    const id = parseInt(req.params.id);
    try {
        console.log(`Updating Darshan ID ${id} with name:`, req.body.name);
        console.log("RECEIVED BODY for UPDATE:", JSON.stringify(req.body, null, 2)); // DEBUG LOG

        // Check for duplicate name (excluding current item)
        if (req.body.name) {
            const nameToCheck = req.body.name.trim();
            const existing = await Darshan.findOne({
                name: { $regex: new RegExp(`^${escapeRegex(nameToCheck)}$`, 'i') },
                id: { $ne: id }
            });
            if (existing) {
                console.log("Duplicate found during update:", existing.name);
                return res.status(400).json({ message: "A Darshan with this name already exists." });
            }
        }

        const updateData = { ...req.body };
        if (updateData.name) updateData.name = updateData.name.trim(); // Trim name on update too

        if (!updateData.slug && updateData.name) {
            // Strip 'darshan' from name if present to avoid '-darshan-vipdarshan'
            let base = updateData.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
            if (base.endsWith('-darshan')) {
                base = base.replace(/-darshan$/, '');
            }
            updateData.slug = base.endsWith('-vipdarshan') ? base : base + '-vipdarshan';
        }


        const updatedItem = await Darshan.findOneAndUpdate(
            { id: id },
            updateData,
            { new: true, upsert: true } // Create if not exists (materialize seed data)
        );

        res.json(updatedItem);
    } catch (err) {
        console.error("Error updating darshan:", err);
        res.status(400).json({ message: err.message });
    }
});

// Delete darshan
router.delete('/:id', async (req, res) => {
    try {
        const item = await Darshan.findOneAndDelete({ id: parseInt(req.params.id) });
        if (!item) return res.status(404).json({ message: 'Darshan not found' });
        res.json({ message: 'Darshan deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
