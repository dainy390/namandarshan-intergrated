const mongoose = require('mongoose');

const PrasadamSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    slug: { type: String, unique: true, sparse: true },
    title: { type: String, required: true },
    image: { type: String, required: true },
    description: { type: String, required: true },
    templeName: { type: String, required: true },
    location: { type: String, required: true },
    inclusions: [{ item: String }],
    reviews: [{
        name: String,
        location: String,
        comment: String,
        rating: Number
    }],
    significance: [{ item: String, description: String }],
    faqs: [{ question: String, answer: String }],
    seoTitle: { type: String, required: false },
    seoDescription: { type: String, required: false },
    seoKeywords: { type: String, required: false },
    structuredData: { type: Object, required: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Prasadam', PrasadamSchema);
