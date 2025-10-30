const mongoose = require('mongoose');


const AuditSchema = new mongoose.Schema({
action: String,
userId: String,
timestamp: { type: Date, default: Date.now },
details: Object
});


module.exports = mongoose.model('Audit', AuditSchema);