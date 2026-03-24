require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');

async function debug() {
    try {
        console.log('Connecting to:', process.env.MONGODB_URI);
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected.');
        
        const collections = await mongoose.connection.db.listCollections().toArray();
        console.log('Collections:', collections.map(c => c.name));
        
        // Try to find users in 'crmusers' specifically
        const users = await mongoose.connection.db.collection('crmusers').find({}).toArray();
        console.log('Users in crmusers:', users);
        
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
debug();
