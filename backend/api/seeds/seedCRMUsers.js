// Seed CRM Users Script
// Run this with: node backend/api/seeds/seedCRMUsers.js

const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../server/.env') });

const CRMUser = require('../models/CRMUser');

const seedUsers = [
    {
        userId: 'amardeep',
        agentName: 'Amardeep Kumar',
        password: 'password123', // In production, this would be hashed
        role: 'master_admin',
        isActive: true,
        permissions: ['view_leads', 'edit_leads', 'delete_leads', 'export_data', 'manage_users', 'view_stats'],
        createdBy: 'system'
    },
    {
        userId: 'atharv',
        agentName: 'Atharv Patel',
        password: 'password123',
        role: 'admin',
        isActive: true,
        permissions: ['view_leads', 'edit_leads', 'delete_leads', 'export_data', 'view_stats'],
        createdBy: 'system'
    },
    {
        userId: 'manager',
        agentName: 'Manager Account',
        password: 'password123',
        role: 'manager',
        isActive: true,
        permissions: ['view_leads', 'edit_leads'],
        createdBy: 'system'
    }
];

const seedCRMUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ MongoDB Connected');

        // Clear existing users (optional - comment out to prevent data loss)
        // await CRMUser.deleteMany({});
        // console.log('Cleared existing CRM users');

        // Create users
        for (const userData of seedUsers) {
            const existingUser = await CRMUser.findOne({ userId: userData.userId });

            if (existingUser) {
                console.log(`⚠️  User ${userData.userId} already exists, skipping...`);
            } else {
                await CRMUser.create(userData);
                console.log(`✅ Created user: ${userData.userId} (${userData.role})`);
            }
        }

        console.log('\n✅ CRM user seeding complete!\n');
        console.log('Test Credentials:');
        console.log('================');
        seedUsers.forEach(user => {
            console.log(`User ID: ${user.userId}`);
            console.log(`Agent Name: ${user.agentName}`);
            console.log(`Password: password123`);
            console.log(`Role: ${user.role}`);
            console.log('---');
        });

        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding CRM users:', error);
        process.exit(1);
    }
};

seedCRMUsers();
