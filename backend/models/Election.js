const mongoose = require('mongoose');

const CandidateSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true }, // C001, C002, etc.
    name: { type: String, required: true },
    party: { type: String, required: true },
    motto: String,
});

const ElectionSchema = new mongoose.Schema({
    electionName: { type: String, required: true, default: 'General Election' },
    status: { type: String, enum: ['setup', 'active', 'completed'], default: 'setup' },
    candidates: [CandidateSchema],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Election', ElectionSchema);