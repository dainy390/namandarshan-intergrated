const express = require('express');
const router = express.Router();
const PanchangData = require('../models/PanchangData');

// --- In-memory daily cache ---
let cachedPanchang = null;
let cacheDate = null; // 'YYYY-MM-DD' string

const VARANASI_LAT = 25.3176;
const VARANASI_LNG = 82.9739;
const IST_OFFSET = 5.5;

const API_BASE = 'https://json.freeastrologyapi.com';

const buildPayload = () => {
    // Use IST for the date
    const now = new Date();
    const istMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (IST_OFFSET * 3600000);
    const ist = new Date(istMs);

    return {
        year: ist.getFullYear(),
        month: ist.getMonth() + 1,
        date: ist.getDate(),
        hours: 6,
        minutes: 0,
        seconds: 0,
        latitude: VARANASI_LAT,
        longitude: VARANASI_LNG,
        timezone: IST_OFFSET,
        config: {
            observation_point: 'topocentric',
            ayanamsha: 'lahiri'
        }
    };
};

const getTodayKey = () => {
    const now = new Date();
    const istMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (IST_OFFSET * 3600000);
    const ist = new Date(istMs);
    return `${ist.getFullYear()}-${String(ist.getMonth() + 1).padStart(2, '0')}-${String(ist.getDate()).padStart(2, '0')}`;
};

// --- Circuit Breaker for 429s ---
let last429Time = 0;
const QUOTA_COOLDOWN = 60 * 60 * 1000; // 1 hour

const fetchEndpoint = async (endpoint, payload, apiKey) => {
    // If we're in a cooldown period, don't even try
    if (Date.now() - last429Time < QUOTA_COOLDOWN) {
        return "RATE_LIMITED";
    }

    try {
        const res = await fetch(`${API_BASE}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey
            },
            body: JSON.stringify(payload)
        });

        if (res.status === 429) {
            console.error(`Panchang API hit 429 Rate Limit for ${endpoint}`);
            last429Time = Date.now();
            return "RATE_LIMITED";
        }

        if (!res.ok) {
            console.error(`Panchang API error for ${endpoint}: ${res.status}`);
            return null;
        }
        return await res.json();
    } catch (err) {
        console.error(`Panchang fetch failed for ${endpoint}:`, err.message);
        return null;
    }
};

const parseApiResponse = (response) => {
    if (!response) return null;
    let data = response.output || response.body || response;
    
    // Unwrap stringified JSON (could be double stringified!)
    let iterations = 0;
    while (typeof data === 'string' && iterations < 3) {
        try {
            data = JSON.parse(data);
        } catch (e) {
            break; // not valid JSON
        }
        iterations++;
    }
    return data;
};

const fetchAllPanchang = async (apiKey) => {
    const payload = buildPayload();
    const sleep = (ms) => new Promise(r => setTimeout(r, ms));

    const results = {};
    const endpoints = [
        { key: 'tithi', name: 'tithi-durations' },
        { key: 'nakshatra', name: 'nakshatra-durations' },
        { key: 'yoga', name: 'yoga-durations' },
        { key: 'karana', name: 'karana-durations' },
        { key: 'sunriseSunset', name: 'getsunriseandset' },
        { key: 'lunarMonth', name: 'lunarmonthinfo' },
        { key: 'ritu', name: 'rituinfo' },
        { key: 'samvat', name: 'samvatinfo' },
        { key: 'rahuKalam', name: 'rahu-kalam' }
    ];

    for (let i = 0; i < endpoints.length; i++) {
        const ep = endpoints[i];
        const res = await fetchEndpoint(ep.name, payload, apiKey);
        
        if (res === "RATE_LIMITED") {
            results[ep.key] = null;
            break; // Stop all further fetching if rate limited
        }
        
        results[ep.key] = parseApiResponse(res);
        
        // Only sleep if there's another endpoint to fetch
        if (i < endpoints.length - 1) {
            await sleep(2000);
        }
    }

    const sunriseSunset = results.sunriseSunset;

    return {
        tithi: results.tithi,
        nakshatra: results.nakshatra,
        yoga: results.yoga,
        karana: results.karana,
        sunrise: sunriseSunset?.sun_rise_time || sunriseSunset?.sun_rise || sunriseSunset?.sunrise || null,
        sunset: sunriseSunset?.sun_set_time || sunriseSunset?.sun_set || sunriseSunset?.sunset || null,
        lunarMonth: results.lunarMonth,
        ritu: results.ritu,
        samvat: results.samvat,
        rahuKalam: results.rahuKalam,
        date: getTodayKey(),
        location: 'Varanasi, India'
    };
};

// --- Hardcoded Festival Data (2026) ---
const festivals2026 = [
    { date: '2026-01-14', name: 'Makar Sankranti' },
    { date: '2026-02-17', name: 'Maha Shivaratri' },
    { date: '2026-03-14', name: 'Holi' },
    { date: '2026-03-30', name: 'Ugadi / Gudi Padwa' },
    { date: '2026-04-02', name: 'Ram Navami' },
    { date: '2026-04-14', name: 'Hanuman Jayanti' },
    { date: '2026-05-12', name: 'Akshaya Tritiya' },
    { date: '2026-07-07', name: 'Guru Purnima' },
    { date: '2026-08-14', name: 'Raksha Bandhan' },
    { date: '2026-08-22', name: 'Janmashtami' },
    { date: '2026-09-01', name: 'Ganesh Chaturthi' },
    { date: '2026-10-02', name: 'Navratri Begins' },
    { date: '2026-10-11', name: 'Dussehra' },
    { date: '2026-10-31', name: 'Diwali' },
    { date: '2026-11-02', name: 'Govardhan Puja' },
    { date: '2026-11-03', name: 'Bhai Dooj' },
    { date: '2026-12-25', name: 'Tulsi Vivah' },
];

// --- Weekday Mantras ---
const weekdayMantras = {
    0: { deity: 'Surya Dev (Sun)', mantra: 'ॐ सूर्याय नमः', meaning: 'Salutations to the Sun God, source of all energy and light.' },
    1: { deity: 'Lord Shiva', mantra: 'ॐ नमः शिवाय', meaning: 'I bow to Lord Shiva, the auspicious one, the transformer.' },
    2: { deity: 'Lord Hanuman', mantra: 'ॐ हनुमते नमः', meaning: 'Salutations to Lord Hanuman, the embodiment of devotion and strength.' },
    3: { deity: 'Lord Vishnu', mantra: 'ॐ नमो भगवते वासुदेवाय', meaning: 'Salutations to Lord Vasudeva (Krishna), the Supreme Being.' },
    4: { deity: 'Lord Vishnu / Brihaspati', mantra: 'ॐ बृहस्पतये नमः', meaning: 'Salutations to Brihaspati, the Guru of the Devas.' },
    5: { deity: 'Goddess Lakshmi', mantra: 'ॐ श्रीं महालक्ष्म्यै नमः', meaning: 'Salutations to Goddess Mahalakshmi, bestower of wealth and prosperity.' },
    6: { deity: 'Lord Shani Dev', mantra: 'ॐ शं शनैश्चराय नमः', meaning: 'Salutations to Lord Shani, the slow-moving one who teaches patience.' },
};

router.get('/today', async (req, res) => {
    try {
        const todayKey = getTodayKey();

        // Return cached memory data if available
        if (cachedPanchang && cacheDate === todayKey) {
            return res.json({ success: true, data: cachedPanchang, cached: true });
        }

        // Check MongoDB Database cache (crucial for protecting API limits in Vercel Serverless)
        const dbCache = await PanchangData.findOne({ dateKey: todayKey });
        if (dbCache) {
            // Populate memory cache to save DB queries on this instance
            cachedPanchang = dbCache.data;
            cacheDate = todayKey;
            return res.json({ success: true, data: dbCache.data, cached: true });
        }

        const apiKey = process.env.PANCHANG_API_KEY;
        if (!apiKey) {
            // Return fallback static data if no API key configured
            const now = new Date();
            const istMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (IST_OFFSET * 3600000);
            const dayOfWeek = new Date(istMs).getDay();
            
            return res.json({
                success: true,
                data: {
                    tithi: null,
                    nakshatra: null,
                    yoga: null,
                    karana: null,
                    sunrise: null,
                    sunset: null,
                    lunarMonth: null,
                    ritu: null,
                    samvat: null,
                    rahuKalam: null,
                    date: todayKey,
                    location: 'Varanasi, India',
                    festivals: festivals2026.filter(f => f.date >= todayKey).slice(0, 5),
                    mantra: weekdayMantras[dayOfWeek],
                    weekday: dayOfWeek,
                },
                cached: false,
                noApiKey: true
            });
        }

        // Fetch fresh data
        const panchang = await fetchAllPanchang(apiKey);

        // Validate that we got at least some data besides Tithi (to avoid caching partial failures)
        const isDataComplete = !!(panchang.nakshatra || panchang.yoga || panchang.sunrise);

        // Get current IST day of week for mantra
        const now = new Date();
        const istMs = now.getTime() + (now.getTimezoneOffset() * 60000) + (IST_OFFSET * 3600000);
        const dayOfWeek = new Date(istMs).getDay();

        panchang.festivals = festivals2026.filter(f => f.date >= todayKey).slice(0, 5);
        panchang.mantra = weekdayMantras[dayOfWeek];
        panchang.weekday = dayOfWeek;

        // Cache it in memory only if valid
        if (isDataComplete) {
            cachedPanchang = panchang;
            cacheDate = todayKey;

            // Persist to MongoDB cache (fire and forget)
            PanchangData.findOneAndUpdate(
                { dateKey: todayKey },
                { $set: { data: panchang } },
                { upsert: true, new: true }
            ).catch(err => console.error("Failed to save Panchang to MongoDB:", err));
        }

        res.json({ success: true, data: panchang, cached: false });
    } catch (error) {
        console.error('Panchang route error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch Panchang data' });
    }
});

module.exports = router;
