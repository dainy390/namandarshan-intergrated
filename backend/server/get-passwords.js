require('dotenv').config();
const mongoose = require('mongoose');

// Define schema locally to avoid dependency issues
const CRMUserSchema = new mongoose.Schema({
    userId: String,
    agentName: String,
    password: String, // We need to see this
    role: String,
    isActive: Boolean
}, { collection: 'crmusers' }); // Explicit collection name

const CRMUser = mongoose.model('CRMUser', CRMUserSchema);

async function checkUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        
        const users = await CRMUser.find({});
        
        console.log('JSON_OUTPUT_START');
        console.log(JSON.stringify(users, null, 2));
        console.log('JSON_OUTPUT_END');
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkUsers();
