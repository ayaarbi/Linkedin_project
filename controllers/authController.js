const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

//Inscription page
exports.getRegister = (req, res) => {
    res.render('auth/register', { 
        pageTitle: 'Inscription', 
        errors: [], 
        oldInput: {} 
    });
};

//Inscription logic
exports.register = async (req, res) => { 
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        //if there are validation errors
        return res.render('auth/register', {
            pageTitle: 'Inscription',
            errors: errors.array(), 
            oldInput: req.body     
        });
    }

    const { firstname, lastname, companyName, email, password, role } = req.body;
    try {
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.render('auth/register', {
                pageTitle: 'Inscription',
                errors: [{ msg: 'Cet email est déjà utilisé.' }],
                oldInput: req.body 
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        let defaultPhoto;
        if (role === 'company') {
            defaultPhoto = '/images/default-company.png'; // Image Entreprise
        } else {
            defaultPhoto = '/images/default-user.png';    // Image Candidate
        }

        //create new user object
        let newUserObj = {
            email,
            password: hashedPassword,
            role: role || 'user', 
            experiences: [],
            skills: []
        };

        if (role === 'company') {
            newUserObj.companyName = companyName;
            newUserObj.firstname = companyName; 
            newUserObj.lastname = "(Entreprise)";
            newUserObj.photo = '/images/default-company.png'; 
        } else {
            newUserObj.firstname = firstname;
            newUserObj.lastname = lastname;
        }

        const newUser = new User(newUserObj);
        await newUser.save();
        res.redirect('/login');

    } catch (err) {
        console.log(err);
        res.status(500).send("Erreur serveur");
    }
};

//connexion page
exports.getLogin = (req, res) => {
    let message = req.session.error;
    req.session.error = null; 
    
    res.render('auth/login', { 
        pageTitle: 'Connexion',
        errorMessage: message
    });
};


exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email: email });

        if (!user) {
            req.session.error = 'Email introuvable';
            return res.redirect('/login');
        }

        const doMatch = await bcrypt.compare(password, user.password);
        
        if (doMatch) {
            req.session.user = user;
            req.session.isLoggedIn = true;
            //save session then redirect
            return req.session.save(err => {
                if (err) console.log(err);
                res.redirect('/posts');
            });

        } else {
            req.session.error = 'Mot de passe incorrect';
            return req.session.save(err => {
                res.redirect('/login');
            });
        }
        
    } catch (err) {
        console.error(err);
        req.session.error = "Une erreur technique est survenue";
        res.redirect('/login');
    }
};

//Deconnexion
exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
};