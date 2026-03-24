const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const Lead = require("../models/Lead");

/**
 * POST /api/crm/csv-import
 * Bulk import leads from CSV data
 */
router.post("/", async (req, res) => {
    try {
        const { records, serviceType, importTarget = "lead" } = req.body;

        if (!records || !Array.isArray(records) || records.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No records provided for import",
            });
        }

        const results = {
            total: records.length,
            success: 0,
            failed: 0,
            errors: [],
        };

        // Process each record
        for (let i = 0; i < records.length; i++) {
            const record = records[i];

            try {
                if (importTarget === "booking") {
                    // Build the booking document based on Booking model schema
                    const bookingData = {
                        type: serviceType || record.type || "general",
                        serviceName: record.serviceName || record.serviceType || record.serviceDetails || record.service || "Imported Lead",
                        source: "csv-import",
                        status: record.status || "new",
                        assignedTo: record.assignedTo || record.panditAssigned || record.agent || "",
                        userDetails: {
                            name: record.name || record.customerName || record.leadName || "Unknown",
                            email: record.email || "",
                            mobile: record.mobile || record.phone || record.contact || "",
                        },
                        bookingDetails: {
                            date: record.date || record.preferredDate || record.paymentDate || new Date(),
                            amount: parseFloat(record.amountReceived || record.received || record.payment || record.amount || 0) || 0,
                        },
                        notes: record.notes || record.remarks || "",
                    };

                    if (record.whatsapp) bookingData.userDetails.whatsapp = record.whatsapp;
                    await Booking.create(bookingData);
                } else {
                    // Default to Lead model
                    const leadData = {
                        leadInformation: {
                            name: record.name || record.customerName || record.leadName || "Unknown",
                            email: record.email || "",
                            source: "csv-import",
                        },
                        contactDetails: {
                            mobile: record.mobile || record.phone || record.contact || "",
                            whatsapp: record.whatsapp || record.mobile || record.phone || "",
                        },
                        templeAndDate: {
                            temple: record.temple || record.location || "Not Specified",
                            preferredDate: record.date || record.preferredDate || record.paymentDate || new Date(),
                            serviceType: serviceType || record.serviceType || record.service || "other",
                        },
                        currentStage: record.status || "new lead",
                        assignedTo: record.assignedTo || record.agent || "",
                        revenue: parseFloat(record.amountReceived || record.received || record.payment || record.amount || 0) || 0,
                        notes: [{
                            text: "CSV Imported record",
                            addedBy: "system",
                            addedByName: "System Admin"
                        }]
                    };
                    await Lead.create(leadData);
                }
                results.success++;
            } catch (error) {
                results.failed++;
                results.errors.push({
                    row: i + 1,
                    data: record,
                    error: error.message,
                });
            }
        }

        res.json({
            success: true,
            message: `Import complete: ${results.success} successful, ${results.failed} failed`,
            results,
        });
    } catch (error) {
        console.error("CSV Import Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to import CSV data",
            error: error.message,
        });
    }
});

module.exports = router;
