const express = require('express');
const router = express.Router();
const Lead = require('../models/Lead');
const { requireAdminOrAbove, requireMasterAdmin, requireUser } = require('../middleware/auth');
const {
    buildLeadVisibilityFilter,
    getOptionalCRMUser,
    getPerformanceOwnerUserId,
    mergeMongoQueries,
} = require('../utils/crmAccess');

// Helper function to build filter query
const buildFilterQuery = (filters) => {
    const query = {};

    if (filters.stage && filters.stage !== 'all') {
        query.currentStage = filters.stage;
    }

    if (filters.status && filters.status !== 'all') {
        query.status = filters.status;
    }

    if (filters.assignedTo) {
        query.assignedTo = filters.assignedTo;
    }

    if (filters.serviceType) {
        query['templeAndDate.serviceType'] = filters.serviceType;
    }

    if (filters.dateFrom || filters.dateTo) {
        query['templeAndDate.preferredDate'] = {};
        if (filters.dateFrom) {
            query['templeAndDate.preferredDate'].$gte = new Date(filters.dateFrom);
        }
        if (filters.dateTo) {
            query['templeAndDate.preferredDate'].$lte = new Date(filters.dateTo);
        }
    }

    if (filters.search) {
        query.$or = [
            { 'leadInformation.name': { $regex: filters.search, $options: 'i' } },
            { 'leadInformation.email': { $regex: filters.search, $options: 'i' } },
            { 'contactDetails.mobile': { $regex: filters.search, $options: 'i' } },
            { leadId: { $regex: filters.search, $options: 'i' } }
        ];
    }

    if (filters.urgent === 'true') {
        const today = new Date();
        today.setHours(23, 59, 59, 999);

        const fourHoursAgo = new Date(Date.now() - 4 * 60 * 60 * 1000);

        query.$or = [
            // 1. Due date is today or past
            {
                'nextAction.dueDate': { $lte: today },
                'currentStage': { $nin: ['converted/won', 'lost', 'duplicate/invalid', 'not interested'] }
            },
            // 2. New leads older than 4 hours
            {
                'currentStage': 'new lead',
                'createdAt': { $lte: fourHoursAgo }
            }
        ];
    }

    if (filters.hasNextAction === 'true') {
        query['nextAction.dueDate'] = { $exists: true, $ne: null };
    }

    return query;
};

// Get all leads with filtering, pagination, and search
router.get('/', async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            sort = '-createdAt',
            stage,
            status,
            assignedTo,
            serviceType,
            dateFrom,
            dateTo,
            search,
            urgent,
            hasNextAction
        } = req.query;

        const filters = { stage, status, assignedTo, serviceType, dateFrom, dateTo, search, urgent, hasNextAction };
        const baseQuery = buildFilterQuery(filters);
        const currentUser = await getOptionalCRMUser(req);
        const visibilityQuery = await buildLeadVisibilityFilter(currentUser);
        const query = mergeMongoQueries(baseQuery, visibilityQuery);

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const leads = await Lead.find(query)
            .sort(sort)
            .limit(parseInt(limit))
            .skip(skip);

        const total = await Lead.countDocuments(query);

        res.json({
            success: true,
            data: leads,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                pages: Math.ceil(total / parseInt(limit))
            }
        });

    } catch (error) {
        console.error('Error fetching leads:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching leads'
        });
    }
});

// Get single lead by ID
router.get('/:id', async (req, res) => {
    try {
        const currentUser = await getOptionalCRMUser(req);
        const visibilityQuery = await buildLeadVisibilityFilter(currentUser);
        const query = mergeMongoQueries({ leadId: req.params.id }, visibilityQuery);
        const lead = await Lead.findOne(query);

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: 'Lead not found'
            });
        }

        res.json({
            success: true,
            data: lead
        });

    } catch (error) {
        console.error('Error fetching lead:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching lead'
        });
    }
});

// Create new lead (all users)
router.post('/', requireUser, async (req, res) => {
    try {
        if (req.body.assignedTo && !req.body.performanceOwnerUserId) {
            req.body.performanceOwnerUserId = req.body.assignedTo;
            req.body.performanceOwnerName = req.body.performanceOwnerName || req.body.assignedTo;
            req.body.assignedAt = new Date();
        }

        const newLead = new Lead(req.body);
        const savedLead = await newLead.save();

        // Emit real-time notification
        const io = req.app.get("io");
        if (io) {
            io.emit("new_lead", {
                type: "Lead",
                recordType: "lead",
                id: savedLead.leadId,
                name: savedLead.leadInformation?.name || "Unknown",
                service: savedLead.serviceType || "Unknown",
                location: savedLead.templeAndDate?.locationName || "Unknown",
                timestamp: savedLead.createdAt || new Date()
            });
        }

        res.status(201).json({
            success: true,
            message: 'Lead created successfully',
            data: savedLead
        });

    } catch (error) {
        console.error('Error creating lead:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error creating lead'
        });
    }
});

// Update lead
router.put('/:id', async (req, res) => {
    try {
        // First, get the existing lead to check if status is changing to "converted"
        const existingLead = await Lead.findOne({ leadId: req.params.id });

        if (!existingLead) {
            return res.status(404).json({
                success: false,
                message: 'Lead not found'
            });
        }

        if (req.body.assignedTo !== undefined) {
            const currentUser = await getOptionalCRMUser(req);
            const preservedPerformanceOwner = getPerformanceOwnerUserId(existingLead) || String(req.body.assignedTo || '').trim();
            req.body.performanceOwnerUserId = req.body.performanceOwnerUserId || preservedPerformanceOwner;
            req.body.performanceOwnerName = req.body.performanceOwnerName ||
                existingLead.performanceOwnerName ||
                existingLead.assignedTo ||
                currentUser?.agentName ||
                preservedPerformanceOwner;

            // Set assignedAt if it's a new assignment
            if (req.body.assignedTo && req.body.assignedTo !== existingLead.assignedTo) {
                req.body.assignedAt = new Date();
            }
        }

        // Log activity if status changed
        if (req.body.currentStage && req.body.currentStage !== existingLead.currentStage) {
            const activityEntry = {
                action: 'status_change',
                previousStatus: existingLead.currentStage,
                newStatus: req.body.currentStage,
                changedBy: req.body._userId || 'system',
                changedByName: req.body._userName || 'System',
                description: `Status changed from "${existingLead.currentStage}" to "${req.body.currentStage}"`,
                timestamp: new Date()
            };

            if (!req.body.activityLog) {
                req.body.activityLog = existingLead.activityLog || [];
            }
            req.body.activityLog.push(activityEntry);
        }

        // Check if status changed to "converted/won"
        const isNewlyConverted = req.body.currentStage === 'converted/won' &&
            existingLead.currentStage !== 'converted/won';

        if (isNewlyConverted) {
            req.body.convertedDate = new Date();
        }

        // Update the lead
        const lead = await Lead.findOneAndUpdate(
            { leadId: req.params.id },
            req.body,
            { new: true, runValidators: true }
        );

        // Check if we need to transfer to OPS CRM
        if (isNewlyConverted && existingLead.serviceType !== 'ops') {
            try {
                // Create a duplicate entry in OPS CRM
                const opsLeadData = {
                    serviceType: 'ops',
                    customerDetails: lead.customerDetails,
                    serviceDetails: {
                        ...lead.serviceDetails,
                        originalServiceType: lead.serviceType,
                        originalLeadId: lead.leadId
                    },
                    pricing: lead.pricing,
                    bookingDetails: lead.bookingDetails,
                    currentStage: 'new lead', // Start fresh in OPS
                    priority: lead.priority || 'medium',
                    notes: `Auto-transferred from ${lead.serviceType.toUpperCase()} CRM. ${lead.notes || ''}`,
                    assignedTo: lead.assignedTo,
                    performanceOwnerUserId: lead.performanceOwnerUserId || lead.assignedTo,
                    performanceOwnerName: lead.performanceOwnerName || lead.assignedTo
                };

                const opsLead = new Lead(opsLeadData);
                await opsLead.save();

                console.log(`Auto-created OPS CRM entry ${opsLead.leadId} from converted lead ${lead.leadId}`);

                return res.json({
                    success: true,
                    message: 'Lead updated and automatically transferred to OPS CRM',
                    data: lead,
                    opsLeadId: opsLead.leadId
                });
            } catch (opsError) {
                console.error('Error creating OPS lead:', opsError);
                // Still return success for the main update, but note the OPS creation failed
                return res.json({
                    success: true,
                    message: 'Lead updated successfully, but OPS transfer failed',
                    data: lead,
                    warning: 'Failed to create OPS CRM entry'
                });
            }
        }

        // Normal response if not newly converting or already ops
        res.json({
            success: true,
            message: 'Lead updated successfully',
            data: lead
        });

    } catch (error) {
        console.error('Error updating lead:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error updating lead'
        });
    }
});

// Delete lead (all users)
router.delete('/:id', requireAdminOrAbove, async (req, res) => {
    try {
        const lead = await Lead.findOneAndDelete({ leadId: req.params.id });

        if (!lead) {
            return res.status(404).json({
                success: false,
                message: 'Lead not found'
            });
        }

        res.json({
            success: true,
            message: 'Lead deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting lead:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting lead'
        });
    }
});

// Bulk update leads
router.post('/bulk-update', async (req, res) => {
    try {
        const { leadIds, updates } = req.body;

        if (!leadIds || !Array.isArray(leadIds) || leadIds.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Lead IDs array is required'
            });
        }

        const result = await Lead.updateMany(
            { leadId: { $in: leadIds } },
            updates
        );

        res.json({
            success: true,
            message: `Updated ${result.modifiedCount} leads`,
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        console.error('Error in bulk update:', error);
        res.status(400).json({
            success: false,
            message: error.message || 'Error updating leads'
        });
    }
});

// Export leads to CSV
router.get('/export/csv', async (req, res) => {
    try {
        const { stage, status, assignedTo, serviceType, dateFrom, dateTo, search } = req.query;
        const filters = { stage, status, assignedTo, serviceType, dateFrom, dateTo, search };
        const baseQuery = buildFilterQuery(filters);
        const currentUser = await getOptionalCRMUser(req);
        const visibilityQuery = await buildLeadVisibilityFilter(currentUser);
        const query = mergeMongoQueries(baseQuery, visibilityQuery);

        const leads = await Lead.find(query).sort('-createdAt');

        // Build CSV content
        const headers = [
            'Lead ID',
            'Name',
            'Email',
            'Mobile',
            'WhatsApp',
            'Temple',
            'Preferred Date',
            'Service Type',
            'Current Stage',
            'Assigned To',
            'Next Action',
            'Status',
            'Created At'
        ];

        let csv = headers.join(',') + '\n';

        leads.forEach(lead => {
            const row = [
                lead.leadId,
                `"${lead.leadInformation.name || ''}"`,
                lead.leadInformation.email || '',
                lead.contactDetails.mobile || '',
                lead.contactDetails.whatsapp || '',
                `"${lead.templeAndDate.temple || ''}"`,
                lead.templeAndDate.preferredDate ? new Date(lead.templeAndDate.preferredDate).toISOString().split('T')[0] : '',
                lead.templeAndDate.serviceType || '',
                lead.currentStage,
                lead.assignedTo || '',
                `"${lead.nextAction?.action || ''}"`,
                lead.status,
                new Date(lead.createdAt).toISOString()
            ];
            csv += row.join(',') + '\n';
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=leads_export_${Date.now()}.csv`);
        res.send(csv);

    } catch (error) {
        console.error('Error exporting leads:', error);
        res.status(500).json({
            success: false,
            message: 'Error exporting leads'
        });
    }
});

module.exports = router;
