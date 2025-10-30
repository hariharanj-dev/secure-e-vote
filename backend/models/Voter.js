const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const VoterSchema = new mongoose.Schema({
    voterId: { type: String, unique: true, required: true },
    aadhaar: { type: String, unique: true, required: true },
    // ⭐ NEW FIELD: Email for secure communication
    email: { type: String, unique: true, required: true }, 
    name: String,
    age: Number,
    gender: String,
    location: String, // "City, State"
    occupation: String,
    pinHash: String,
    hasVoted: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Voter', VoterSchema);