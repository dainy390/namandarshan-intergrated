const router = require('express').Router();
const Booking = require('../models/Booking');
const Lead = require('../models/Lead');
const {
    buildLeadVisibilityFilter,
    getOptionalCRMUser,
    mergeMongoQueries,
} = require('../utils/crmAccess');

router.get('/', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.length < 2) {
            return res.json({ success: true, count: 0, data: [] });
        }

        const currentUser = await getOptionalCRMUser(req);
        const visibilityQuery = await buildLeadVisibilityFilter(currentUser);

        const regex = new RegExp(q, 'i');
        const limit = 10;

        // Search Bookings
        const bookingPromise = Booking.find(mergeMongoQueries({
            $or: [
                { 'leadId': regex },
                { 'userDetails.name': regex },
                { 'userDetails.mobile': regex },
                { 'userDetails.whatsapp': regex },
                { 'contactDetails.mobile': regex },
                { 'serviceName': regex }
            ]
        }, visibilityQuery))
            .limit(limit)
            .sort({ createdAt: -1 })
            .lean();

        // Search Leads
        const leadPromise = Lead.find(mergeMongoQueries({
            $or: [
                { leadId: regex },
                { 'leadInformation.name': regex },
                { 'leadInformation.email': regex },
                { 'contactDetails.mobile': regex },
                { 'contactDetails.whatsapp': regex },
                { 'templeAndDate.serviceType': regex }
            ]
        }, visibilityQuery))
            .limit(limit)
            .sort({ createdAt: -1 })
            .lean();

        const [bookings, leads] = await Promise.all([bookingPromise, leadPromise]);

        // Format results
        const formattedBookings = bookings.map(b => ({
            id: b.leadId || b._id,
            type: b.type || 'booking',
            title: b.serviceName || b.userDetails?.name || 'Booking',
            subtitle: b.userDetails?.mobile || b.bookingDetails?.date,
            status: b.status,
            link: `crm/${b.type || 'darshan'}?search=${b._id}`, // Deep linking might need adjustment
            data: b
        }));

        const formattedLeads = leads.map(l => ({
            id: l.leadId || l._id,
            type: 'lead',
            title: l.leadInformation?.name || 'Lead',
            subtitle: l.contactDetails?.mobile || l.leadInformation?.email,
            status: l.currentStage || l.status,
            link: `crm/all-leads?search=${l.leadId || l._id}`,
            data: l
        }));

        return res.json({
            success: true,
            count: formattedBookings.length + formattedLeads.length,
            data: [...formattedBookings, ...formattedLeads]
        });

    } catch (error) {
        console.error('Search API Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

module.exports = router;
