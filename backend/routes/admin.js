const express = require('express');
const router = express.Router();
const Voter = require('../models/Voter');
const Vote = require('../models/Vote');
const Audit = require('../models/Audit');
const Election = require('../models/Election'); // Import the new model

// Basic admin auth using ENV variables (for demo)
function checkAdmin(req, res, next) {
    const auth = req.header('x-admin-secret');
    if (!auth || auth !== process.env.ADMIN_PASS)
        return res.status(401).json({ error: 'Unauthorized' });
    next();
}

// --- NEW ELECTION MANAGEMENT ROUTES ---

// Get current election details
router.get('/election', checkAdmin, async (req, res) => {
    try {
        const election = await Election.findOne().sort({ createdAt: -1 });
        res.json({ election });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Create/Update election and candidates
router.post('/election', checkAdmin, async (req, res) => {
    const { electionName, candidates } = req.body;
    if (!electionName || !Array.isArray(candidates) || candidates.length === 0) {
        return res.status(400).json({ error: 'Missing election name or candidates list' });
    }

    // Basic validation and generation of candidate IDs
    const validatedCandidates = candidates.map((c, index) => ({
        id: `C${String(index + 1).padStart(3, '0')}`, // C001, C002, etc.
        name: c.name || `Candidate ${index + 1}`,
        party: c.party || 'Independent',
        motto: c.motto || '',
    }));
    
    try {
        await Election.deleteMany({}); // Clear previous election
        const newElection = new Election({
            electionName,
            candidates: validatedCandidates,
            status: 'active'
        });
        await newElection.save();

        await Audit.create({
            action: 'election_created',
            userId: 'ADMIN',
            details: { electionName, totalCandidates: validatedCandidates.length }
        });
        res.json({ success: true, election: newElection });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// --- EXISTING ANALYTICS ROUTE ---
router.get('/analytics', checkAdmin, async (req, res) => {
    try {
        const votes = await Vote.find();
        const voters = await Voter.find();

        // Votes per candidate
        const perCandidate = votes.reduce((acc, v) => {
            acc[v.candidateId] = (acc[v.candidateId] || 0) + 1;
            return acc;
        }, {});

        // Age groups
        const ageGroup = votes.reduce((acc, v) => {
            acc[v.demographics.ageGroup] = (acc[v.demographics.ageGroup] || 0) + 1;
            return acc;
        }, {});

        // Gender
        const gender = votes.reduce((acc, v) => {
            acc[v.demographics.gender] = (acc[v.demographics.gender] || 0) + 1;
            return acc;
        }, {});

        // Location
        const location = votes.reduce((acc, v) => {
            acc[v.demographics.location] = (acc[v.demographics.location] || 0) + 1;
            return acc;
        }, {});

        res.json({
            totalVotes: votes.length,
            totalVoters: voters.length,
            perCandidate,
            ageGroup,
            gender,
            location
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ✅ NEW: Candidate Region Analysis Route
router.get('/candidate/:id', checkAdmin, async (req, res) => {
    try {
        const candidateId = req.params.id;

        // Find all votes for this candidate
        const votes = await Vote.find({ candidateId });

        if (!votes.length) {
            return res.json({ votesByLocation: {} });
        }

        // Group by demographics.location
        const regionVotes = votes.reduce((acc, v) => {
            const region = v.demographics?.location || 'Unknown';
            acc[region] = (acc[region] || 0) + 1;
            return acc;
        }, {});

        res.json({ votesByLocation: regionVotes });
    } catch (err) {
        console.error('Error fetching candidate region data:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// --- OTHER EXISTING ROUTES ---

// Get all voters
router.get('/voters', checkAdmin, async (req, res) => {
    const voters = await Voter.find().select('-pinHash');
    res.json({ voters });
});

// Get audit log
router.get('/audit', checkAdmin, async (req, res) => {
    const logs = await Audit.find().sort({ timestamp: -1 }).limit(1000);
    res.json({ logs });
});

module.exports = router;
