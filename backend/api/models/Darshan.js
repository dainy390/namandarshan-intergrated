const mongoose = require('mongoose');

const darshanSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    slug: { type: String, unique: true }, // SEO friendly URL
    location: { type: String, required: true },
    description: { type: String, required: false }, // Optional in list view, required in detail?
    image: { type: String, required: true },
    image: { type: String, required: true },
    // features removed

    // Detailed fields for Booking Page
    historyArchitectureDesc: { type: String, required: false },
    historyArchitectureImage: { type: String, required: false },
    // Fields removed as per request
    // religiousSignificance
    // festivalCelebrations
    // surroundings
    faqs: [{
        question: { type: String },
        answer: { type: String }
    }],
    // entryFee, darshanTimings, address, notableEvents, connectivity, liveDarshanUrl REMOVED

    // New Fields
    schedule: [{
        label: { type: String }, // e.g. "Temple Opens"
        time: { type: String }   // e.g. "5:15 AM"
    }],
    scheduleSummer: [{ // Optional Summer Timings
        label: { type: String },
        time: { type: String }
    }],
    scheduleWinter: [{ // Optional Winter Timings
        label: { type: String },
        time: { type: String }
    }],
    scheduleSectionTitle: { type: String }, // Custom title for schedule section
    scheduleDescription: { type: String },  // Description below the schedule title
    scheduleNote: { type: String },         // Note at the bottom of the schedule
    mapImage: { type: String, required: false }, // Custom map image URL
    googleMapLink: { type: String, required: false }, // Google Maps URL
    seoTitle: { type: String, required: false },
    seoDescription: { type: String, required: false },
    seoKeywords: { type: String, required: false },
    structuredData: { type: Object, required: false }, // Store JSON-LD object directly

    // Extended Content Fields
    subtitle: { type: String, required: false },
    significance: {
        title: { type: String },
        description: { type: String },
        points: [{ type: String }]
    },
    darshanOptionsTitle: { type: String }, // Custom title for Darshan Options section
    darshanOptions: [{
        title: { type: String },
        description: { type: String },
        price: { type: String } // Optional price info
    }],
    services: {
        title: { type: String }, // e.g., "Assisted Darshan with Naman"
        description: { type: String },
        items: [{
            title: { type: String },
            description: { type: String }
        }]
    },

    // --- International Temple Specific Fields ---
    introHighlights: [{ type: String }],
    structureTitle: { type: String },
    structureDesc: { type: String },
    structurePoints: [{ type: String }],
    structureFooter: { type: String },
    experienceTitle: { type: String },
    experienceDesc: { type: String },
    experienceSections: [{
        title: { type: String },
        text: { type: String }
    }],
    whyVisitTitle: { type: String },
    whyVisitFooter: { type: String },
    surroundingsDesc: { type: String },
    ctaTitle: { type: String },
    ctaDescription: { type: String },
    ctaLink: { type: String },
    visitorGuide: [{
        title: { type: String },
        text: { type: String }
    }],
    visitorGuideFooter: { type: String },

    // Reviews Section (Admin Managed)
    reviews: [{
        name: { type: String },
        rating: { type: Number }, // 1-5
        comment: { type: String },
        date: { type: String } // e.g. "2024-02-12"
    }],
    // ----------------------------------------

    bookingProcessTitle: { type: String }, // Custom title for Booking Process section
    bookingProcess: [{
        step: { type: String },
        description: { type: String }
    }],
    guidelinesTitle: { type: String }, // Custom title for Guidelines section
    guidelines: [{
        title: { type: String },
        description: { type: String }
    }],
    trustPoints: [{ type: String }], // List of trusted/highlight points
    ctaText: { type: String }, // Custom text for the booking button
    crowdFreeExperience: {
        title: { type: String },
        description: { type: String },
        ctaText: { type: String }
    }
}, { timestamps: true });

module.exports = mongoose.model('Darshan', darshanSchema);