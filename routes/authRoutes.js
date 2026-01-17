const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { check, body } = require('express-validator');

router.get('/register', authController.getRegister);

//POST : inscription with validation
router.post('/register', 
    [
      
        check('email')
            .isEmail().withMessage('Invalid email address')
            .normalizeEmail(),

        check('password')
            .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long')
            .matches(/\d/).withMessage('Password must contain at least one digit'),

        body('confirmPassword').custom((value, { req }) => {
            if (value !== req.body.password) {
                throw new Error('Passwords do not match');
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