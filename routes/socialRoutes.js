const express = require('express');
const router = express.Router();
const socialController = require('../controllers/socialController');

const isAuth = require('../middleware/is-auth');
router.use(isAuth); // Protection globale

//Gestion des Follows
router.post('/follow/:id', socialController.toggleFollow);

//Boîte de réception des msgs
router.get('/messages', socialController.getInbox); 
router.get('/chat', socialController.getInbox); 

//Salle de discussion room
router.get('/chat/:id', socialController.getChat);

//Envoyer un message
router.post('/chat/:id', socialController.sendMessage);

module.exports = router;