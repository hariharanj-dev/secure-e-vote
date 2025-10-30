const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Voter = require('../models/Voter');
const Vote = require('../models/Vote');
const Audit = require('../models/Audit');
const Election = require('../models/Election'); // Import the new model
const { authVoter } = require('../utils/middleware');

function ageGroupFromAge(age) {
    if (age < 25) return '18-24';
    if (age < 40) return '25-39';
    if (age < 60) return '40-59';
    return '60+';
}

// Remove the hardcoded CANDIDATES constant

// Get candidates from the database
router.get('/candidates', async (req, res) => {
    try {
        const election = await Election.findOne().sort({ createdAt: -1 }); // Get the latest/active election
        if (!election) return res.json({ candidates: [] }); // Return empty if no election is set up
        res.json({ electionName: election.electionName, candidates: election.candidates });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// Cast vote
router.post('/cast', authVoter, async (req, res) => {
// ... (keep the rest of the /cast route as is)
// ...
    const { candidateId } = req.body;
    try {
        const voter = await Voter.findOne({ voterId: req.voter.voterId });
        if (!voter) return res.status(404).json({ error: 'Voter not found' });
        if (voter.hasVoted) return res.status(400).json({ error: 'Already voted' });

        // Add a check to ensure the candidateId is valid for the current election
        const currentElection = await Election.findOne().sort({ createdAt: -1 });
        if (!currentElection || !currentElection.candidates.some(c => c.id === candidateId)) {
            await Audit.create({ action: 'vote_cast_failed', userId: voter.voterId, details: { candidateId, reason: 'Invalid candidate' } });
            return res.status(400).json({ error: 'Invalid candidate selection.' });
        }


        const transactionId = `TXN-${uuidv4().split('-')[0].toUpperCase()}`;
        const demographics = {
            ageGroup: ageGroupFromAge(voter.age),
            gender: voter.gender,
            location: voter.location.split(',')[0].trim(),
            occupation: voter.occupation
        };

        const vote = new Vote({ transactionId, voterId: voter.voterId, candidateId, demographics });
        await vote.save();

        voter.hasVoted = true;
        await voter.save();

        await Audit.create({ action: 'vote_cast', userId: voter.voterId, details: { candidateId, transactionId } });

        res.json({ success: true, transactionId, voteTime: vote.voteTime, candidateId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;