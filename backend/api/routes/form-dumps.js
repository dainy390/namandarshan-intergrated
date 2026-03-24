const express = require('express');
const router = express.Router();
const FormDump = require('../models/FormDump');
const { sendFormDumpEmail } = require('../../utils/mailer');
const { requireUser } = require('../middleware/auth');


// Upsert a form dump (create or update by sessionId)
router.post('/', async (req, res) => {
    try {
        const { sessionId, formType, formData, serviceName, pageUrl, status, userAgent } = req.body;

        if (!sessionId || !formType) {
            return res.status(400).json({ error: 'sessionId and formType are required' });
        }

        const updatedDump = await FormDump.findOneAndUpdate(
            { sessionId },
            {
                sessionId,
                formType,
                formData: formData || {},
                serviceName: serviceName || '',
                pageUrl: pageUrl || '',
                status: status || 'in_progress',
                userAgent: userAgent || ''
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        // Helper to check email criteria
        const shouldNotify = (data) => {
            const keys = Object.keys(data || {});
            const filled = keys.filter(k => data[k] && String(data[k]).trim() !== '');
            const hasContact = keys.some(k => ['mobile', 'whatsapp', 'email', 'phone'].includes(k.toLowerCase()) && data[k]);
            return filled.length >= 2 || hasContact;
        };

        if (status === 'abandoned' && !updatedDump.isNotified) {
            if (shouldNotify(formData)) {
                await sendFormDumpEmail(updatedDump).then(async () => {
                    updatedDump.isNotified = true;
                    await updatedDump.save();
                }).catch(err => console.error(`[FormDump] Email ERROR:`, err));
            }
        } else if (status === 'in_progress' && !updatedDump.isNotified) {
            // Send proactive email after 10 seconds if user is still on page and hasn't converted
            setTimeout(async () => {
                try {
                    const latest = await FormDump.findOne({ sessionId });
                    if (latest && !latest.isNotified && latest.status !== 'converted' && shouldNotify(latest.formData)) {
                        await sendFormDumpEmail(latest).then(async () => {
                            latest.isNotified = true;
                            await latest.save();
                        });
                    }
                } catch (e) { console.error('[FormDump] Proactive error:', e); }
            }, 5000);
        }

        res.status(200).json(updatedDump);
    } catch (err) {
        console.error('[FormDump] Error saving:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// Get form dumps with optional filters
router.get('/', async (req, res) => {
    try {
        const { status, formType, limit = 100, skip = 0 } = req.query;

        const filter = {};
        if (status) filter.status = status;
        if (formType) filter.formType = formType;

        const dumps = await FormDump.find(filter)
            .sort({ updatedAt: -1 })
            .limit(parseInt(limit))
            .skip(parseInt(skip));

        const total = await FormDump.countDocuments(filter);

        res.json({ data: dumps, total });
    } catch (err) {
        console.error('[FormDump] Error fetching:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// Export form dumps to CSV
router.get('/export', requireUser, async (req, res) => {
    try {
        const { status, formType } = req.query;
        const filter = {};
        if (status) filter.status = status;
        if (formType) filter.formType = formType;

        const dumps = await FormDump.find(filter).sort({ updatedAt: -1 });

        // Define CSV headers
        const headers = [
            'ID',
            'Form Type',
            'Service Name',
            'Status',
            'Name',
            'Email',
            'Phone/WhatsApp/Mobile',
            'Page URL',
            'Created At',
            'Updated At',
            'Full Form Data'
        ].join(',');

        // Transform data to CSV rows
        const rows = dumps.map(dump => {
            const fd = dump.formData || {};
            const contactName = fd.name || '-';
            const contactEmail = fd.email || '-';
            const contactPhone = fd.phone || fd.whatsapp || fd.mobile || '-';
            const createdAt = new Date(dump.createdAt).toLocaleString();
            const updatedAt = new Date(dump.updatedAt).toLocaleString();
            const fullData = JSON.stringify(fd).replace(/"/g, '""');

            return [
                dump._id,
                dump.formType,
                `"${(dump.serviceName || '').replace(/"/g, '""')}"`,
                dump.status,
                `"${(contactName || '').replace(/"/g, '""')}"`,
                `"${(contactEmail || '').replace(/"/g, '""')}"`,
                `"${(contactPhone || '').replace(/"/g, '""')}"`,
                `"${(dump.pageUrl || '').replace(/"/g, '""')}"`,
                `"${createdAt}"`,
                `"${updatedAt}"`,
                `"${fullData}"`
            ].join(',');
        });

        const csvContent = [headers, ...rows].join('\n');

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename=form-dumps-${new Date().toISOString().split('T')[0]}.csv`);
        res.status(200).send(csvContent);

    } catch (err) {
        console.error('[FormDump] Export Error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
