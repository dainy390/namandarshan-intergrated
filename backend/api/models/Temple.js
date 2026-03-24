const mongoose = require('mongoose');

const templeSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true }, // Keeping custom ID for now to maintain compatibility with frontend
    name: { type: String, required: true },
    slug: { type: String, unique: true }, // SEO friendly URL
    location: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    historyArchitectureDesc: { type: String, required: false },
    historyArchitectureImage: { type: String, required: false }, // Image for Historical & Architectural section
    religiousSignificanceDesc: { type: String, required: false },
    religiousSignificanceImage: { type: String, required: false }, // Image for Religious Significance section
    festivalCelebrationsDesc: { type: String, required: false },
    festivalCelebrationsImage: { type: String, required: false }, // Image for Festivals & Celebrations section
    surroundingsDesc: { type: String, required: false }, // Text for Surroundings Area & Attractions
    faqs: [{
        question: { type: String, required: true },
        answer: { type: String, required: true }
    }],
    entryFee: { type: String, required: false },
    darshanTimings: { type: String, required: false },
    darshanSchedule: [{ // Structured timings with headings
        label: { type: String }, // e.g. "Morning Darshan"
        time: { type: String }   // e.g. "6:00 AM - 12:00 PM"
    }],
    address: { type: String, required: false },
    notableEvents: { type: String, required: false },
    connectivity: { type: String, required: false },
    liveDarshanUrl: { type: String, required: false },
    seoTitle: { type: String, required: false },
    seoDescription: { type: String, required: false },
    seoKeywords: { type: String, required: false },
    structuredData: { type: Object, required: false }, // Store JSON-LD object directly

    // International Specific Fields
    subTitle: { type: String, required: false },
    introHighlights: [{ type: String }],
    structureTitle: { type: String, required: false },
    structureDesc: { type: String, required: false },
    structurePoints: [{ type: String }],
    structureFooter: { type: String, required: false },
    experienceTitle: { type: String, required: false },
    experienceDesc: { type: String, required: false },
    experienceSections: [{ // Structured Experience Sections
        title: { type: String },
        text: { type: String }
    }],
    whyVisitTitle: { type: String, required: false },
    whyVisitFooter: { type: String, required: false },
    ctaTitle: { type: String, required: false },
    ctaDescription: { type: String, required: false },
    ctaText: { type: String, required: false },
    ctaLink: { type: String, required: false },
    visitorGuide: [{ // Flexible "What to Know" points
        title: { type: String },
        text: { type: String }
    }],
    visitorGuideFooter: { type: String, required: false }
}, { timestamps: true });

module.exports = mongoose.model('Temple', templeSchema);