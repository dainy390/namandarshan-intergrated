require('dotenv').config({ path: 'backend/server/.env' });
const mongoose = require('mongoose');
const fs = require('fs');
const { parse } = require('csv-parse');
const path = require('path');

// Define Booking Schema inline to avoid dependency issues
const BookingSchema = new mongoose.Schema({
    type: String,
    serviceId: String,
    serviceName: String,
    userDetails: {
        name: String,
        mobile: String,
        whatsapp: String,
        email: String,
        address: String
    },
    bookingDetails: mongoose.Schema.Types.Mixed,
    status: {
        type: String,
        default: 'new lead'
    },
    createdAt: Date,
    activityLog: Array
}, { collection: 'bookings' });

const Booking = mongoose.model('Booking', BookingSchema);

const CSV_FILE_PATH = '/Users/priyanshu7/Downloads/wp_darshan_requests.csv';

function parseDate(dateStr) {
    // Format: 10-12-2025 17:27 or 18-01-2026
    if (!dateStr) return new Date();

    try {
        const parts = dateStr.split(' ');
        const dateParts = parts[0].split('-'); // DD-MM-YYYY

        let dateObj;
        if (parts.length > 1) {
            // Has time
            const timeParts = parts[1].split(':');
            dateObj = new Date(dateParts[2], dateParts[1] - 1, dateParts[0], timeParts[0], timeParts[1]);
        } else {
            // Just date
            dateObj = new Date(dateParts[2], dateParts[1] - 1, dateParts[0]);
        }
        return isNaN(dateObj.getTime()) ? new Date() : dateObj;
    } catch (e) {
        console.warn(`Failed to parse date: ${dateStr}, using now`);
        return new Date();
    }
}

async function seed() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error('MONGODB_URI is missing');
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        // Clean up previous imports
        const deleteResult = await Booking.deleteMany({ serviceId: 'imported-csv' });
        console.log(`Cleared ${deleteResult.deletedCount} previous imported records.`);

        const records = [];
        const parser = fs
            .createReadStream(CSV_FILE_PATH)
            .pipe(parse({
                columns: true, // Auto-discover columns
                skip_empty_lines: true
            }));

        for await (const record of parser) {
            // Map CSV to Schema
            // CSV: id,full_name,phone,email,darshan_date,message,created_at,temple_name

            records.push({
                type: 'darshan', // Explicitly set type to darshan
                serviceId: 'imported-csv',
                serviceName: record.temple_name || 'Darshan Request',
                userDetails: {
                    name: record.full_name || 'Unknown',
                    mobile: record.phone || '',
                    email: record.email || '',
                    whatsapp: record.phone || ''
                },
                bookingDetails: {
                    date: parseDate(record.darshan_date), // Changed from darshanDate to date
                    originalMessage: record.message,
                    templeName: record.temple_name,
                    importedId: record.id
                },
                status: 'new', // Changed from 'new lead' to 'new'
                createdAt: parseDate(record.created_at),
                activityLog: [{
                    action: 'import',
                    description: 'Imported from CSV',
                    timestamp: new Date()
                }]
            });
        }

        console.log(`Parsed ${records.length} records. Inserting...`);

        const result = await Booking.insertMany(records);

        console.log(`Successfully inserted ${result.length} bookings.`);
        console.log('Done.');
        process.exit(0);

    } catch (error) {
        console.error('Error seeding data:', error);
        process.exit(1);
    }
}

seed();
