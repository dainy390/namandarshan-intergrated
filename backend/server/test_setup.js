const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const CRMUser = require('../api/models/CRMUser');
require('dotenv').config({ path: './.env' });

async function run() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb+srv://admin:priyanshu7@cluster0.o5h6h.mongodb.net/namandarshan?retryWrites=true&w=majority');
        console.log('Connected to DB');
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('testpass123', salt);
        
        await CRMUser.findOneAndDelete({ userId: 'testagent123' });
        
        await CRMUser.create({
            userId: 'testagent123',
            agentName: 'Test Agent',
            password: hashedPassword,
            role: 'agent',
            isActive: true
        });
        console.log('Test agent created successfully');
        process.exit(0);
    } catch(e) {
        console.error(e);
        process.exit(1);
    }
}
run();
