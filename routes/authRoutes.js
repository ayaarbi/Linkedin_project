const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { check, body } = require('express-validator');

//GET : Page d'inscription
router.get('/register', authController.getRegister);

//POST : Traitement de l'inscription AVEC VALIDATION
router.post('/register', 
    [
      
        check('email')
            .isEmail().withMessage('Email invalide')
            .normalizeEmail(),

        check('password')
            .isLength({ min: 8 }).withMessage('Le mot de passe doit faire au moins 8 caractères')
            .matches(/\d/).withMessage('Le mot de passe doit contenir au moins un chiffre'),

        body('confirmPassword').custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Les mots de passe ne correspondent pas');
            }
            return true;
        })
    ],
    authController.register
);

router.get('/login', authController.getLogin);
router.post('/login', authController.login);
router.get('/logout', authController.logout);

module.exports = router;