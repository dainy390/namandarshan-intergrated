const { MongoClient } = require('mongodb');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const templesData = require('./data/temples.json');

const uri = process.env.MONGODB_URI;

const seedDB = async () => {
    const client = new MongoClient(uri);

    try {
        console.log("Connecting to MongoDB (Native Driver)...");
        await client.connect();
        console.log("Connected successfully");

        const db = client.db('temples'); // Explicitly selecting database
        const collection = db.collection('temples'); // Explicitly selecting collection based on Mongoose model name 'Temple' -> 'temples'

        console.log("Clearing existing data...");
        await collection.deleteMany({});
        console.log('Cleared existing temples');

        // Insert new data
        console.log(`Inserting ${templesData.length} records...`);
        // Ensure dates or other types are handled if needed (JSON is usually strings/numbers, fine for now)
        await collection.insertMany(templesData.map(t => ({
            ...t,
            createdAt: new Date(),
            updatedAt: new Date()
        })));
        console.log('Seeded temples data successfully');

    } catch (err) {
        console.error('Error seeding database:', err);
    } finally {
        await client.close();
    }
};

seedDB();
