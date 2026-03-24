const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const Temple = require('../api/models/Temple');

const checkTemple = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB");

        // Find temples with 'international' keyword
        const temples = await Temple.find({
            $or: [
                { seoKeywords: { $regex: 'international', $options: 'i' } },
                { name: { $regex: 'Haveli', $options: 'i' } }
            ]
        });

        console.log(`Found ${temples.length} international temples.`);

        temples.forEach(t => {
            console.log("---------------------------------------------------");
            console.log(`Name: ${t.name}`);
            console.log(`Slug: ${t.slug}`);
            console.log(`ID: ${t.id}`);
            console.log(`Entry Fee: '${t.entryFee}'`);
            console.log(`Darshan Timings: '${t.darshanTimings}'`);
            console.log(`Connectivity: '${t.connectivity}'`);
            console.log(`Notable Events: '${t.notableEvents}'`);
            console.log("---------------------------------------------------");
        });

        if (temples.length === 0) {
            console.log("No international temples found.");
        }

        mongoose.connection.close();
    } catch (err) {
        console.error(err);
    }
};

checkTemple();
