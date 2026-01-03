const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const isAuth = require('../middleware/is-auth');
const upload = require('../middleware/upload');


router.get('/', profileController.getMyProfile);

// Afficher le formulaire de modif profil
router.get('/edit', profileController.getEditProfile);

// Traiter le formulaire de modif profil
router.post('/edit', 
    upload.fields([
        { name: 'photo', maxCount: 1 }, 
        { name: 'videoCV', maxCount: 1 } 
    ]), 
    profileController.updateProfile
);
//Route sans ID pour download mon propre CV
router.get('/pdf', isAuth, profileController.downloadCV);

//Route avec ID pour donwload  le CV d'un candidat
router.get('/pdf/:id', isAuth, profileController.downloadCV);

router.post('/delete-media', profileController.deleteMedia);

//Route pour voir la page des notifs
router.get('/notifications', isAuth, profileController.getNotifications);

//Route pour traité le formulaire de reponse
router.post('/notifications/reply', isAuth, profileController.replyToNotification);

router.get('/:id', profileController.getUserProfile);

module.exports = router;