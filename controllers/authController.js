const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');

//Affichage de la page d'inscription
exports.getRegister = (req, res) => {
    res.render('auth/register', { 
        pageTitle: 'Inscription', 
        errors: [], 
        oldInput: {} 
    });
};

//Traiter l'inscription
exports.register = async (req, res) => { 
    //On vérifie les erreurs AVANT de lancer la logique ---
    const errors = validationResult(req);
    
    if (!errors.isEmpty()) {
        // Si validation échoue (ex: mot de passe trop court), on réaffiche le form
        return res.render('auth/register', {
            pageTitle: 'Inscription',
            errors: errors.array(), // On envoie la liste des erreurs à la vue
            oldInput: req.body      // On renvoie ce que l'user a écrit pour ne pas qu'il recommence tout
        });
    }

    const { firstname, lastname, companyName, email, password, role } = req.body;
    try {
        const existingUser = await User.findOne({ email: email });
        if (existingUser) {
            return res.render('auth/register', {
                pageTitle: 'Inscription',
                errors: [{ msg: 'Cet email est déjà utilisé.' }],
                oldInput: req.body // J'ai ajouté oldInput ici aussi pour l'UX
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        let defaultPhoto;
        if (role === 'company') {
            defaultPhoto = '/images/default-company.png'; // Image Entreprise
        } else {
            defaultPhoto = '/images/default-user.png';    // Image Candidat
        }

        //Construction de l'objet User selon le role
        let newUserObj = {
            email,
            password: hashedPassword,
            role: role || 'user', // Par défaut user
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

//Afficher la page de connexion
exports.getLogin = (req, res) => {
    // On passe un message d'erreur vide par défaut
    let message = req.session.error;
    req.session.error = null; // On nettoie le message après l'avoir lu
    
    res.render('auth/login', { 
        pageTitle: 'Connexion',
        errorMessage: message
    });
};

//Traiter la connexion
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
            //sauvegarde avant la redirection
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