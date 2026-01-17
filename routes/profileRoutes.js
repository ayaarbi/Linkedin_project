const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const isAuth = require('../middleware/is-auth');
const upload = require('../middleware/upload');


router.get('/', profileController.getMyProfile);

router.get('/edit', profileController.getEditProfile);

router.post('/edit', 
    upload.fields([
        { name: 'photo', maxCount: 1 }, 
        { name: 'videoCV', maxCount: 1 } 
    ]), 
    profileController.updateProfile
);
//without ID to download own CV
router.get('/pdf', isAuth, profileController.downloadCV);

router.get('/pdf/:id', isAuth, profileController.downloadCV);

router.post('/delete-media', profileController.deleteMedia);

router.get('/notifications', isAuth, profileController.getNotifications);

router.post('/notifications/reply', isAuth, profileController.replyToNotification);

router.get('/:id', profileController.getUserProfile);

module.exports = router;