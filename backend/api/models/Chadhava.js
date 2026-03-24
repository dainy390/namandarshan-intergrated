const mongoose = require('mongoose');

const ChadhavaSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    slug: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    longDescription: String,
    image: { type: String, required: true },
    tag: { type: String, required: true },
    features: [String],
    significance: [{ title: String, description: String }],
    reviews: [{
        name: String,
        location: String,
        comment: String,
        rating: Number
    }],
    faqs: [{ question: String, answer: String }],
    templeName: { type: String, required: true },
    seoTitle: { type: String, required: false },
    seoDescription: { type: String, required: false },
    seoKeywords: { type: String, required: false },
    structuredData: { type: Object, required: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Chadhava', ChadhavaSchema);
