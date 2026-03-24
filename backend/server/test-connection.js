const { MongoClient } = require('mongodb');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });

const uri = process.env.MONGODB_URI;
console.log("Testing connection to:", uri.replace(/:([^@]+)@/, ':****@'));

const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
});

async function run() {
    try {
        console.log("Attempting to connect with native driver...");
        await client.connect();
        console.log("Connected successfully to server");

        const db = client.db('temples');
        const collection = db.collection('test_connection');

        console.log("Attempting ping...");
        await db.command({ ping: 1 });
        console.log("Ping successful!");

        console.log("Attempting insert...");
        const insertResult = await collection.insertOne({ test: 1, date: new Date() });
        console.log("Insert successful:", insertResult.insertedId);

        console.log("Attempting delete...");
        await collection.deleteOne({ _id: insertResult.insertedId });
        console.log("Delete successful");

    } catch (err) {
        console.error("Connection/Operation Failed:", err);
    } finally {
        await client.close();
    }
}

run();
