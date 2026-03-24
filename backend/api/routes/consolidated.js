const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Order = require('../models/Order');
const Lead = require('../models/Lead');
const { requireMasterAdmin } = require('../middleware/auth');
const { getOptionalCRMUser, buildLeadVisibilityFilter, mergeMongoQueries } = require('../utils/crmAccess');

// Consolidated Leads API
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            sort = '-createdAt',
            search,
            status,
            type,
            assignedTo
        } = req.query;

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const currentUser = await getOptionalCRMUser(req);
        const visibilityFilter = await buildLeadVisibilityFilter(currentUser);

        // Build base filters for each collection
        const buildBaseSearch = (namePath, emailPath, mobilePath, servicePath) => {
            if (!search) return {};
            return {
                $or: [
                    { [namePath]: { $regex: search, $options: 'i' } },
                    { [emailPath]: { $regex: search, $options: 'i' } },
                    { [mobilePath]: { $regex: search, $options: 'i' } },
                    { [servicePath]: { $regex: search, $options: 'i' } }
                ]
            };
        };

        const bookingFilter = mergeMongoQueries(
            visibilityFilter,
            status && status !== 'all' ? { status } : {},
            type && type !== 'all' ? { type } : {},
            assignedTo ? { assignedTo } : {},
            buildBaseSearch('userDetails.name', 'userDetails.email', 'userDetails.mobile', 'serviceName')
        );

        const orderFilter = mergeMongoQueries(
            visibilityFilter,
            status && status !== 'all' ? { status } : {},
            type && type !== 'all' ? { type } : {},
            assignedTo ? { assignedTo } : {},
            buildBaseSearch('userDetails.name', 'userDetails.email', 'userDetails.mobile', 'prasadamTitle')
        );

        const leadFilter = mergeMongoQueries(
            visibilityFilter,
            status && status !== 'all' ? { currentStage: status } : {},
            type && type !== 'all' ? { 'templeAndDate.serviceType': type } : {},
            assignedTo ? { assignedTo } : {},
            buildBaseSearch('leadInformation.name', 'leadInformation.email', 'contactDetails.mobile', 'templeAndDate.temple')
        );

        // Aggregation pipeline using $unionWith
        const pipeline = [
            // 1. Start with Bookings
            { $match: bookingFilter },
            { 
                $project: {
                    _id: 1,
                    source: { $literal: 'booking' },
                    type: 1,
                    serviceName: 1,
                    userDetails: 1,
                    status: 1,
                    assignedTo: 1,
                    createdAt: 1,
                    performanceOwnerUserId: 1
                } 
            },
            // 2. Union with Orders
            {
                $unionWith: {
                    coll: 'orders',
                    pipeline: [
                        { $match: orderFilter },
                        {
                            $project: {
                                _id: 1,
                                source: { $literal: 'order' },
                                type: { $ifNull: ['$type', 'prasadam'] },
                                serviceName: '$prasadamTitle',
                                userDetails: 1,
                                status: 1,
                                assignedTo: 1,
                                createdAt: 1,
                                performanceOwnerUserId: 1
                            }
                        }
                    ]
                }
            },
            // 3. Union with Leads
            {
                $unionWith: {
                    coll: 'leads',
                    pipeline: [
                        { $match: leadFilter },
                        {
                            $project: {
                                _id: 1,
                                leadId: 1,
                                source: { $literal: 'lead' },
                                type: '$templeAndDate.serviceType',
                                serviceName: '$templeAndDate.temple',
                                userDetails: {
                                    name: '$leadInformation.name',
                                    email: '$leadInformation.email',
                                    mobile: '$contactDetails.mobile',
                                    whatsapp: '$contactDetails.whatsapp',
                                    address: '$contactDetails.address'
                                },
                                status: '$currentStage',
                                assignedTo: 1,
                                createdAt: 1,
                                performanceOwnerUserId: 1
                            }
                        }
                    ]
                }
            },
            // 4. Sort and Paginate the combined result
            { $sort: { createdAt: sort.startsWith('-') ? -1 : 1 } },
            {
                $facet: {
                    metadata: [{ $count: "total" }],
                    data: [{ $skip: skip }, { $limit: parseInt(limit) }]
                }
            }
        ];

        const results = await Booking.aggregate(pipeline);
        
        const total = results[0]?.metadata[0]?.total || 0;
        const data = results[0]?.data || [];

        res.json({
            success: true,
            data,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });

    } catch (error) {
        console.error('Error fetching consolidated leads:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching consolidated leads',
            error: error.message
        });
    }
});

module.exports = router;
