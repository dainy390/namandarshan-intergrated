require('dotenv').config();
const mongoose = require('mongoose');

const CRMUserSchema = new mongoose.Schema({
    userId: String,
    agentName: String,
    password: String,
    role: String,
    isActive: Boolean,
    permissions: [String]
}, { timestamps: true });

const CRMUser = mongoose.model('CRMUser', CRMUserSchema);

async function checkUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✓ Connected to MongoDB\n');
        
        const users = await CRMUser.find({}).select('userId agentName password role isActive');
        
        console.log('=== EXISTING CRM USERS ===\n');
        users.forEach(user => {
            console.log(`User ID: ${user.userId}`);
            console.log(`Name: ${user.agentName}`);
            console.log(`Password: ${user.password}`);
            console.log(`Role: ${user.role}`);
            console.log(`Active: ${user.isActive}`);
            console.log('---\n');
        });
        
        console.log(`Total users: ${users.length}\n`);
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkUsers();
