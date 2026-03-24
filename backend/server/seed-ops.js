const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const BookingSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true,
        enum: ['darshan', 'puja', 'astro', 'chadhava', 'prasadam', 'yatra', 'package', 'general']
    },
    serviceName: String,
    userDetails: {
        name: String,
        mobile: String,
        email: String,
        location: String
    },
    bookingDetails: {
        date: Date,
        time: String,
        persons: Number,
        requirements: String,
        specialRequests: String,
        darshanDate: Date,
        templeName: String,
        amount: Number
    },
    status: {
        type: String,
        enum: ['new', 'contacted', 'qualified', 'converted', 'won', 'lost', 'completed', 'cancelled', 'in-progress'],
        default: 'new'
    },
    pricing: {
        amount: Number,
        discount: Number,
        finalAmount: Number,
        advancePaid: Number,
        currency: { type: String, default: 'INR' }
    },
    createdAt: Date,
    updatedAt: Date
}, { timestamps: true });

const Booking = mongoose.models.Booking || mongoose.model('Booking', BookingSchema);

const CSV_PATH = '/Users/priyanshu7/Downloads/wp_crm_ops_titan.csv';

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected');
    } catch (err) {
        console.error('MongoDB Connection Error:', err);
        process.exit(1);
    }
};

const seedOps = async () => {
    await connectDB();

    try {
        console.log('Reading CSV...');
        const fileContent = fs.readFileSync(CSV_PATH, 'utf-8');
        const records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true
        });

        console.log(`Found ${records.length} records. Processing...`);

        let inserted = 0;
        let skipped = 0;

        for (const record of records) {
            // Map Fields
            const email = record.lead_email;
            const name = record.customer_name === 'NULL' || !record.customer_name ? `User ${email.split('@')[0]}` : record.customer_name;
            const type = (record.lead_type || 'darshan').toLowerCase(); // Default to darshan if missing? 

            // Status Mapping (Force to Ops statuses)
            let status = 'converted'; // Default for OPS CRM visibility
            if (record.service_status === 'Completed') status = 'completed';
            // If 'Pending', we keep 'converted' (which shows as In Progress usually or just won)
            // Actually 'converted' usually equates to "Won" in our CRM filter.
            // OpsCRM filters for 'converted/won'. So 'converted' is safe.

            // Parse Date from service_details
            let bookingDate = null;
            try {
                if (record.service_details) {
                    // JSON inside CSV might use double quotes escaped?
                    // csv-parse handles it usually.
                    const details = JSON.parse(record.service_details);
                    // Check for dates
                    if (details.darshan) bookingDate = details.darshan;
                    else if (details.puja) bookingDate = details.puja;
                    else if (details.consult_date) bookingDate = details.consult_date;
                }
            } catch (e) {
                // Ignore JSON parse error
            }

            // Fallback date
            if (!bookingDate && record.payment_date) bookingDate = record.payment_date;

            const amount = parseFloat(record.payment_amount) || 0;

            const newBooking = new Booking({
                type: type,
                serviceName: `Imported ${type} Ops`,
                userDetails: {
                    name,
                    email
                },
                bookingDetails: {
                    date: bookingDate ? new Date(bookingDate) : undefined,
                    amount: amount,
                    requirements: record.service_details // Store raw details for reference
                },
                pricing: {
                    finalAmount: amount
                },
                status: status,
                createdAt: record.created_at ? new Date(record.created_at) : new Date(),
                // Add note about legacy import
            });

            await newBooking.save();
            inserted++;
            if (inserted % 50 === 0) console.log(`Imported ${inserted} records...`);
        }

        console.log(`\nImport Completed!`);
        console.log(`Total Records: ${records.length}`);
        console.log(`Inserted: ${inserted}`);

    } catch (error) {
        console.error('Error seeding data:', error);
    } finally {
        await mongoose.disconnect();
    }
};

seedOps();
