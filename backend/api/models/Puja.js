const mongoose = require('mongoose');

const pujaSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    image: { type: String, required: true },
    description: { type: String, required: true },
    about: { type: String, required: true },
    benefits: { type: String, required: true },
    samagri: { type: String, required: true },
    timing: { type: String, required: true },
    duration: { type: String, required: true },
    location: { type: String, required: true },

    // Optional / Advanced fields
    imageFit: { type: String, default: "cover" },
    gloryTitle: { type: String },

    // Arrays of objects
    process: [{
        title: { type: String },
        description: { type: String }
    }],
    faqs: [{
        question: { type: String },
        answer: { type: String }
    }],
    importance: [{
        title: { type: String },
        description: { type: String }
    }],

    // SEO
    seoTitle: { type: String },
    seoDescription: { type: String },
    seoKeywords: { type: String }, // String of comma separated keywords
    structuredData: { type: Object, required: false } // Store JSON-LD object directly
}, { timestamps: true });

module.exports = mongoose.model('Puja', pujaSchema);
