require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');

const CRMUserSchema = new mongoose.Schema({
    userId: String,
    agentName: String,
    password: String,
    role: String
}, { collection: 'crmusers' });

const CRMUser = mongoose.model('CRMUser', CRMUserSchema);

async function check() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing');
        }
        await mongoose.connect(process.env.MONGODB_URI);
        const users = await CRMUser.find({});
        console.log('--- CREDENTIALS ---');
        users.forEach(u => {
            console.log(`User: ${u.userId} | Role: ${u.role} | Password: ${u.password}`);
        });
        console.log('-------------------');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
check();
