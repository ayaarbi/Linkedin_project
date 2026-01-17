const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    location: { type: String, required: true },
    type: { type: String, enum: ['Intenship', 'Alternance', 'CDI', 'CDD'], default: 'Internship' },
    description: { type: String, required: true },
    skillsRequired: [String], 
    createdAt: { type: Date, default: Date.now },
    applicants: {
    type: [{
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        appliedAt: { type: Date, default: Date.now }
    }],
    default: [] 
}
});

module.exports = mongoose.model('Job', jobSchema);