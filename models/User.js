const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

//Sous-schema pour les compétences 
const skillSchema = new mongoose.Schema({
    title: String,
    technology: String,
    description: String,
    level: { type: String, enum: ['Débutant', 'Intermédiaire', 'Expert'] }
});

//Sous-schema pour les expériences
const experienceSchema = new mongoose.Schema({
    role: String,
    company: String,
    description: String,
    startDate: Date,
    endDate: Date,
    current: { type: Boolean, default: false }
});

const userSchema = new mongoose.Schema({
    //Champs commun
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    photo: { type: String, default: '/images/default-user.png' },
    bio: String,
    role: { type: String, enum: ['user', 'company'], default: 'user' },
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    //Champs CANDIDAT
    firstname: { type: String },
    lastname: { type: String },
    skills: [skillSchema],         
    experiences: [experienceSchema], 

    //champs ENTREPRISE
    companyName: { type: String },   
    location: { type: String },      
    website: { type: String },     
    employeesCount: { type: String }, 
    creationDate: { type: Date }  

});

module.exports = mongoose.model('User', userSchema);