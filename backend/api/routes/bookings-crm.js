const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const { requireAdminOrAbove, requireUser } = require('../middleware/auth');
const { sendFeedbackEmail } = require('../../utils/mailer');
const {
    buildLeadVisibilityFilter,
    getOptionalCRMUser,
    getPerformanceOwnerUserId,
    mergeMongoQueries,
} = require('../utils/crmAccess');

// Helper to build filter query
const buildFilterQuery = (filters) => {
    const query = {};

    const TYPE_MAPPINGS = {
        darshan: ['darshan', 'temple'],
        puja: ['puja'],
        astro: ['astro', 'astrology'],
        chadhawa: ['chadhava', 'Chadhava Service Request'],
        prasadam: ['prasadam', 'Prasadam Service Request'],
        yatra: ['yatra', 'Yatra Inquiry', 'Yatra Service Request', 'international_inquiry', 'package'],
        general: ['general', 'General Inquiry', 'inquiry']
    };

    if (filters.type && filters.type !== 'all') {
        const mappedTypes = TYPE_MAPPINGS[filters.type.toLowerCase()];
        if (mappedTypes) {
            query.type = { $in: mappedTypes };
        } else {
            query.type = filters.type;
        }
    }

    if (filters.status && filters.status !== 'all') {
        if (filters.status === 'converted/won') {
            query.status = { $in: ['converted', 'won', 'confirmed', 'completed', 'in-progress', 'paid', 'converted/won'] };
        } else if (filters.status.includes(',')) {
            query.status = { $in: filters.status.split(',') };
        } else {
            query.status = filters.status;
        }
    }

    if (filters.dateFrom || filters.dateTo) {
        query.createdAt = {};
        if (filters.dateFrom) {
            query.createdAt.$gte = new Date(filters.dateFrom);
        }
        if (filters.dateTo) {
            query.createdAt.$lte = new Date(filters.dateTo);
        }
    }

    if (filters.search) {
        query.$or = [
            { 'userDetails.name': { $regex: filters.search, $options: 'i' } },
            { 'userDetails.email': { $regex: filters.search, $options: 'i' } },
            { 'userDetails.mobile': { $regex: filters.search, $options: 'i' } },
            { serviceName: { $regex: filters.search, $options: 'i' } }
        ];
    }

    if (filters.hasNextAction === 'true') {
        query['nextAction.actionDate'] = { $exists: true, $ne: null };
    }

    if (filters.assignedTo) {
        query.assignedTo = filters.assignedTo;
    }

    return query;
};

const getScopedBookingQuery = async (req, filters = {}) => {
    const baseQuery = buildFilterQuery(filters);
    const currentUser = await getOptionalCRMUser(req);
    const visibilityQuery = await buildLeadVisibilityFilter(currentUser);

    return mergeMongoQueries(baseQuery, visibilityQuery);
};

// --- ROUTES ---

// 1. Export to CSV (MUST be before /:id)
router.get('/export', requireUser, async (req, res) => {
    try {
        console.log('[EXPORT] Starting CRM Export Request');
        console.log('[EXPORT] Query params:', JSON.stringify(req.query));

        const query = await getScopedBookingQuery(req, req.query);
        console.log('[EXPORT] MongoDB Query:', JSON.stringify(query));

        const bookings = await Booking.find(query).sort({ createdAt: -1 }).lean();
        console.log(`[EXPORT] Found ${bookings.length} records in database`);

        // Define CSV headers
        const headers = [
            'Booking ID',
            'Name',
            'Mobile',
            'Email',
            'Service Name',
            'Type',
            'Date',
            'Status',
            'Created At'
        ].join(',');

        // Transform data to CSV rows
        const rows = bookings.map((booking, index) => {
            try {
                const safeDate = (val) => {
                    if (!val) return '-';
                    const d = new Date(val);
                    return isNaN(d.getTime()) ? '-' : d.toLocaleDateString();
                };

                const safeDateTime = (val) => {
                    if (!val) return '-';
                    const d = new Date(val);
                    return isNaN(d.getTime()) ? '-' : d.toLocaleString();
                };

                const date = booking.bookingDetails?.date
                    ? safeDate(booking.bookingDetails.date)
                    : safeDate(booking.bookingDetails?.darshanDate);

                const createdAt = safeDateTime(booking.createdAt);

                // Extra safety for string fields
                const name = booking.userDetails?.name || "";
                const mobile = booking.userDetails?.mobile || "";
                const email = booking.userDetails?.email || "";
                const sName = booking.serviceName || "";

                const safeString = (val) => String(val).replace(/"/g, '""');

                return [
                    String(booking._id),
                    `"${safeString(name)}"`,
                    `"${safeString(mobile)}"`,
                    `"${safeString(email)}"`,
                    `"${safeString(sName)}"`,
                    booking.type || "-",
                    `"${date}"`,
                    booking.status || "-",
                    `"${createdAt}"`
                ].join(',');
            } catch (mapError) {
                console.error(`[EXPORT] FATAL Error mapping record at index ${index}:`, mapError);
                console.error(`[EXPORT] Problematic record:`, JSON.stringify(booking));
                throw mapError;
            }
        });

        const csvContent = [headers, ...rows].join('\n');
        console.log(`[EXPORT] Successfully generated CSV content (${csvContent.length} bytes)`);

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=bookings-${new Date().toISOString().split('T')[0]}.csv`);
        res.status(200).send(csvContent);
        console.log('[EXPORT] Response sent successfully');

    } catch (error) {
        console.error('[EXPORT] CRITICAL EXPORT ERROR:', error);
        res.status(500).json({
            success: false,
            message: 'Error exporting CSV',
            error: error.message,
            stack: error.stack
        });
    }
});

// 2. Get booking statistics
router.get('/stats/summary', async (req, res) => {
    try {
        const stats = await Booking.aggregate([
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 }
                }
            }
        ]);

        const statusStats = await Booking.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                byType: stats,
                byStatus: statusStats,
                total: await Booking.countDocuments()
            }
        });

    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching statistics'
        });
    }
});

// 3. Get all bookings with filtering, pagination, and search
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            sort = '-createdAt',
            type,
            status,
            dateFrom,
            dateTo,
            search,
            hasNextAction,
            assignedTo
        } = req.query;

        const filters = { type, status, dateFrom, dateTo, search, hasNextAction, assignedTo };
        const query = await getScopedBookingQuery(req, filters);

        console.log('CRM Bookings Query:', JSON.stringify(query));

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const bookings = await Booking.find(query)
            .sort(sort)
            .limit(parseInt(limit))
            .skip(skip);

        const total = await Booking.countDocuments(query);

        res.json({
            success: true,
            data: bookings,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });

    } catch (error) {
        console.error('Error fetching bookings:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching bookings'
        });
    }
});

// 4. Get single booking by ID
router.get('/:id', async (req, res) => {
    try {
        const currentUser = await getOptionalCRMUser(req);
        const visibilityQuery = await buildLeadVisibilityFilter(currentUser);
        const query = mergeMongoQueries({ _id: req.params.id }, visibilityQuery);
        const booking = await Booking.findOne(query);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.json({
            success: true,
            data: booking
        });

    } catch (error) {
        console.error('Error fetching booking:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching booking'
        });
    }
});

// 5. Send feedback email
router.post('/:id/send-feedback', requireUser, async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found' });
        }

        if (!booking.userDetails?.email) {
            return res.status(400).json({ success: false, message: 'No email address found for this booking' });
        }

        await sendFeedbackEmail(booking);

        booking.feedbackSent = true;
        await booking.save();

        res.json({ success: true, message: 'Feedback email sent successfully' });

    } catch (error) {
        console.error('Error sending feedback API:', error);
        res.status(500).json({ success: false, message: 'Error triggering feedback email' });
    }
});

// 6. Public route to save AI Kundali generation requests
router.post('/ai-kundali', async (req, res) => {
    try {
        // The frontend now sends { details: BirthDetails, report: KundaliData }
        const { details, report } = req.body;

        // Backward compatibility if old frontend sends flat structure, or destructure from details
        const name = details?.name || req.body.name;
        const date = details?.date || req.body.date;
        const time = details?.time || req.body.time;
        const latitude = details?.latitude || req.body.latitude;
        const longitude = details?.longitude || req.body.longitude;
        const timezone = details?.timezone || req.body.timezone;
        const place = details?.place || req.body.place;
        const email = details?.email || req.body.email;
        const phone = details?.phone || req.body.phone;

        if (!name || !date || !time) {
            return res.status(400).json({ success: false, message: 'Missing required birth details' });
        }

        const newBooking = new Booking({
            type: 'astro',
            serviceName: 'AI Kundali Generation',
            source: 'website',
            status: 'interested', // Default to interested since they provided contact info
            userDetails: {
                name: name,
                email: email,
                mobile: phone
            },
            bookingDetails: {
                birthDate: date,
                birthTime: time,
                birthPlace: place,
                latitude,
                longitude,
                timezone
            }
        });

        const savedBooking = await newBooking.save();

        // Email sending is now handled separately by the frontend after PDF generation

        res.status(201).json({
            success: true,
            data: savedBooking
        });

    } catch (error) {
        console.error('Error saving AI Kundali:', error);
        res.status(500).json({
            success: false,
            message: 'Error saving AI Kundali Request'
        });
    }
});

// 6.5 Public route to send AI Kundali PDF via email
router.post('/ai-kundali/email', async (req, res) => {
    try {
        const { email, name, report, pdfBase64 } = req.body;

        if (!email || !report) {
            return res.status(400).json({ success: false, message: 'Missing required email or report data' });
        }

        const { sendKundaliEmail } = require('../../utils/mailer');
        await sendKundaliEmail(email, name, report, pdfBase64);

        res.status(200).json({ success: true, message: 'Email dispatched successfully' });
    } catch (error) {
        console.error('Error dispatching AI Kundali email:', error);
        res.status(500).json({
            success: false,
            message: 'Error sending AI Kundali email'
        });
    }
});

// 7. Create new booking
router.post('/', requireUser, async (req, res) => {
    try {
        if (req.body.assignedTo && !req.body.performanceOwnerUserId) {
            req.body.performanceOwnerUserId = req.body.assignedTo;
            req.body.performanceOwnerName = req.body.performanceOwnerName || req.body.assignedTo;
            req.body.assignedAt = new Date();
        }

        const newBooking = new Booking(req.body);
        const savedBooking = await newBooking.save();

        res.status(201).json({
            success: true,
            message: 'Booking created successfully',
            data: savedBooking
        });

    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error creating booking'
        });
    }
});

// 7. Update booking
router.put('/:id', async (req, res) => {
    try {
        const existingBooking = await Booking.findById(req.params.id);

        if (!existingBooking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        const currentUser = await getOptionalCRMUser(req);

        if (req.body.assignedTo !== undefined) {
            const preservedPerformanceOwner = getPerformanceOwnerUserId(existingBooking) || String(req.body.assignedTo || '').trim();
            req.body.performanceOwnerUserId = req.body.performanceOwnerUserId || preservedPerformanceOwner;
            req.body.performanceOwnerName = req.body.performanceOwnerName ||
                existingBooking.performanceOwnerName ||
                existingBooking.assignedTo ||
                currentUser?.agentName ||
                preservedPerformanceOwner;

            // Set assignedAt if it's a new assignment
            if (req.body.assignedTo && req.body.assignedTo !== existingBooking.assignedTo) {
                req.body.assignedAt = new Date();
            }
        }

        const wonStatuses = ['completed', 'confirmed', 'paid', 'converted', 'won', 'in-progress', 'converted/won'];
        const isNowWon = req.body.status && wonStatuses.includes(req.body.status.toLowerCase());
        const wasWon = existingBooking.status && wonStatuses.includes(existingBooking.status.toLowerCase());

        if (isNowWon && !wasWon) {
            req.body.convertedDate = new Date();
            // Ensure revenue is set from bookingDetails.amount if not explicitly provided
            if (req.body.revenue === undefined) {
                req.body.revenue = parseFloat(req.body.bookingDetails?.amount || req.body.pricing?.finalAmount || 0) || 0;
            }
        }

        const updatedBooking = await Booking.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Booking updated successfully',
            data: updatedBooking
        });

    } catch (error) {
        console.error('Error updating booking:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error updating booking'
        });
    }
});

// 8. Delete booking
router.delete('/:id', requireAdminOrAbove, async (req, res) => {
    try {
        const deletedBooking = await Booking.findByIdAndDelete(req.params.id);

        if (!deletedBooking) {
            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        res.json({
            success: true,
            message: 'Booking deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting booking:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting booking'
        });
    }
});

module.exports = router;
