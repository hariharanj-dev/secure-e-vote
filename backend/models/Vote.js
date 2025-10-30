const mongoose = require('mongoose');


const VoteSchema = new mongoose.Schema({
transactionId: { type: String, unique: true },
voterId: String, // store ID only
candidateId: String,
voteTime: { type: Date, default: Date.now },
demographics: {
ageGroup: String,
gender: String,
location: String,
occupation: String
}
});


module.exports = mongoose.model('Vote', VoteSchema);