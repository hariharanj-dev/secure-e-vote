const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const Voter = require('../models/Voter');
const Audit = require('../models/Audit');
// ⭐ 1. IMPORT EMAIL UTILITY
const { sendRegistrationEmail } = require('../utils/email'); 

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey';
const TOKEN_EXPIRY = '7d';

// ------------------ REGISTER ------------------
router.post('/register', async (req, res) => {
    try {
        // ⭐ 2. DESTRUCTURE EMAIL FROM BODY
        const { firstName, lastName, email, age, gender, state, city, occupation, pin, aadhaar } = req.body;

        // ⭐ 3. VALIDATE EMAIL
        if (!firstName || !lastName || !email || !age || !gender || !state || !city || !occupation || !pin || !aadhaar) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (parseInt(age) < 18) return res.status(400).json({ error: 'Must be 18 or older' });
        if (!/^\d{12}$/.test(aadhaar)) return res.status(400).json({ error: 'Invalid Aadhaar number' });

        // Check duplicate Aadhaar
        const existing = await Voter.findOne({ aadhaar });
        if (existing) return res.status(400).json({ error: 'Aadhaar already registered' });

        // Generate voterId
        const voterId = 'VTR-' + uuidv4().split('-')[0].toUpperCase();

        // Hash PIN
        const salt = await bcrypt.genSalt(10);
        const pinHash = await bcrypt.hash(pin, salt);

        const voter = new Voter({
            voterId,
            name: `${firstName} ${lastName}`.trim(),
            email, // ⭐ 4. SAVE EMAIL TO DATABASE
            age,
            gender,
            location: `${city}, ${state}`,
            occupation,
            pinHash,
            aadhaar
        });

        await voter.save();
        
        // ⭐ 5. SEND THE CONFIRMATION EMAIL ASYNC
        // This is done after the save is successful but before the response is sent.
        // We use await to ensure the email call starts, but even if it fails, registration is complete.
        sendRegistrationEmail(email, firstName, voterId);


        // Audit log
        await Audit.create({ action: 'voter_registered', userId: voterId, details: { name: voter.name } });

        // JWT token
        const token = jwt.sign({ voterId, name: voter.name }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

        res.json({
            message: 'Registered successfully',
            voterId,
            token
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during registration' });
    }
});

// ------------------ LOGIN ------------------
router.post('/login', async (req, res) => {
    try {
        const { voterId, pin } = req.body;
        if (!voterId || !pin) return res.status(400).json({ error: 'Voter ID and PIN required' });

        const voter = await Voter.findOne({ voterId });
        if (!voter) return res.status(404).json({ error: 'Voter not found' });

        const isMatch = await bcrypt.compare(pin, voter.pinHash);
        if (!isMatch) {
            await Audit.create({ action: 'voter_login_failed', userId: voterId });
            return res.status(401).json({ error: 'Invalid PIN' });
        }

        const token = jwt.sign({ voterId, name: voter.name }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
        await Audit.create({ action: 'voter_login_success', userId: voterId });

        res.json({
            message: 'Login successful',
            token,
            voter: {
                voterId,
                name: voter.name,
                age: voter.age,
                gender: voter.gender,
                location: voter.location,
                occupation: voter.occupation,
                hasVoted: voter.hasVoted
            }
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during login' });
    }
});

module.exports = router;