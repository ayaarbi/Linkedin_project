const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const upload = require('../middleware/upload'); 
const isAuth = require('../middleware/is-auth');

router.use(isAuth); 

//feed
router.get('/', postController.getAllPosts);

//create post
router.post('/create', upload.single('image'), postController.createPost);

router.get('/delete/:id', postController.deletePost);
 
router.post('/like/:id', postController.toggleLike);
router.post('/comment/:id', postController.addComment);
module.exports = router;