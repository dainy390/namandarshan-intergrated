const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../server/.env') });

// Load Models
const Temple = require('../api/models/Temple');
const Darshan = require('../api/models/Darshan');
const Prasadam = require('../api/models/Prasadam');
const Chadhava = require('../api/models/Chadhava');

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/namandarshan');
        console.log('MongoDB Connected');
        await updateSeoData();
    } catch (err) {
        console.error('Error connecting to MongoDB:', err);
        process.exit(1);
    }
};

const updateSeoData = async () => {
    try {
        console.log('Starting SEO Data Update...');

        // 1. Update Temples
        const temples = await Temple.find({});
        for (const temple of temples) {
            let updates = {};
            if (temple.name.includes("Kashi Vishwanath")) {
                updates = {
                    seoTitle: "Kashi Vishwanath Temple Darshan Booking | Varanasi VIP Darshan",
                    seoDescription: "Book VIP Darshan at Kashi Vishwanath Temple, Varanasi. Experience the divine Jyotirlinga without long queues. Secure your slot for Mangala Aarti and Rudrabhishek now.",
                    seoKeywords: "kashi vishwanath darshan booking, varanasi temple vip entry, kashi vishwanath aarti timing, shivling darshan varanasi, online puja kashi"
                };
            } else if (temple.name.includes("Mahakaleshwar")) {
                updates = {
                    seoTitle: "Mahakaleshwar Ujjain Darshan Booking | Bhasma Aarti Online",
                    seoDescription: "Official booking guide for Mahakaleshwar Temple Ujjain. Get Bhasma Aarti tickets, VIP Darshan, and Jal Abhishek slots. Experience the only South-facing Jyotirlinga.",
                    seoKeywords: "mahakaleshwar darshan booking, bhasma aarti online booking, ujjain mahakal vip darshan, mahakaleshwar jal abhishek cost, shravan maas ujjain darshan"
                };
            } else if (temple.name.includes("Somnath")) {
                updates = {
                    seoTitle: "Somnath Temple Gujarat Darshan | First Jyotirlinga Pilgrimage",
                    seoDescription: "Plan your visit to Somnath Mahadev, the first Jyotirlinga. Book Aarti, Puja, and accommodation. Witness the Sound and Light show at this historic Shiva temple.",
                    seoKeywords: "somnath temple darshan timings, somnath mandir gujarat history, somnath pooja booking, prabhas patan pilgrimage, first jyotirlinga darshan"
                };
            } else {
                // Default fallback based on name/location
                updates = {
                    seoTitle: `${temple.name} Darshan & Puja Booking | ${temple.location}`,
                    seoDescription: `Book online darshan and puja at ${temple.name} in ${temple.location}. Get temple timings, history, and travel guide. Experience divine blessings with hassle-free booking.`,
                    seoKeywords: `${temple.name.toLowerCase()} darshan, ${temple.location.toLowerCase()} temple, online temple booking india, ${temple.name.toLowerCase()} timings`
                };
            }
            await Temple.updateOne({ _id: temple._id }, { $set: updates });
            console.log(`Updated Temple: ${temple.name}`);
        }

        // 2. Update Darshan
        const darshans = await Darshan.find({});
        for (const darshan of darshans) {
            let updates = {};
            // Similar logic for specific mappings can be added
            updates = {
                seoTitle: `${darshan.name} Booking | Online VIP Entry`,
                seoDescription: `Secure your ${darshan.name} at ${darshan.location}. Skip the wait with our VIP booking services. Verified and trusted by thousands of devotees.`,
                seoKeywords: `${darshan.name.toLowerCase()} booking, online darshan ticket, vip temple entry ${darshan.location.toLowerCase()}, fast track darshan`
            };
            await Darshan.updateOne({ _id: darshan._id }, { $set: updates });
            console.log(`Updated Darshan: ${darshan.name}`);
        }

        // 3. Update Prasadam
        const prasadams = await Prasadam.find({});
        for (const prasad of prasadams) {
            const updates = {
                seoTitle: `Buy ${prasad.title} Online | Delivered from ${prasad.templeName}`,
                seoDescription: `Get authentic ${prasad.title} delivered directly from ${prasad.templeName} to your home. Pure, sanctified, and blessed offerings for your family.`,
                seoKeywords: `buy ${prasad.title.toLowerCase()} online, ${prasad.templeName.toLowerCase()} prasadam delivery, sacred temple offerings, online prasad booking`
            };
            await Prasadam.updateOne({ _id: prasad._id }, { $set: updates });
            console.log(`Updated Prasadam: ${prasad.title}`);
        }

        // 4. Update Chadhava
        const chadhavas = await Chadhava.find({});
        for (const chadhava of chadhavas) {
            const updates = {
                seoTitle: `Offer ${chadhava.name} at ${chadhava.templeName} Online`,
                seoDescription: `Offer ${chadhava.name} at ${chadhava.templeName} from the comfort of your home. We perform the offering on your behalf and send video proof.`,
                seoKeywords: `online chadhava ${chadhava.templeName.toLowerCase()}, offer ${chadhava.name.toLowerCase()} temple, digital offerings india`
            };
            await Chadhava.updateOne({ _id: chadhava._id }, { $set: updates });
            console.log(`Updated Chadhava: ${chadhava.name}`);
        }

        console.log('All SEO data updated successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error updating data:', err);
        process.exit(1);
    }
};

connectDB();
