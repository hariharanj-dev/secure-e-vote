const jwt = require('jsonwebtoken');
const Voter = require('../models/Voter');


function authVoter(req, res, next) {
const token = req.header('Authorization')?.replace('Bearer ', '');
if (!token) return res.status(401).json({ error: 'Unauthorized' });
try {
const payload = jwt.verify(token, process.env.JWT_SECRET);
req.voter = payload; // { voterId }
next();
} catch (err) {
return res.status(401).json({ error: 'Invalid token' });
}
}


module.exports = { authVoter };