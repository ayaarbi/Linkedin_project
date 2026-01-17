const express = require('express');
const router = express.Router();
const socialController = require('../controllers/socialController');

const isAuth = require('../middleware/is-auth');
router.use(isAuth); // global protection

router.post('/follow/:id', socialController.toggleFollow);

//inbox
router.get('/messages', socialController.getInbox); 
router.get('/chat', socialController.getInbox); 

//discussion with a specific user
router.get('/chat/:id', socialController.getChat);

router.post('/chat/:id', socialController.sendMessage);

module.exports = router;