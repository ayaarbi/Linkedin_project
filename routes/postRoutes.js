const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const upload = require('../middleware/upload'); 
const isAuth = require('../middleware/is-auth');

router.use(isAuth); 

//Afficher le feed d'acceuil
router.get('/', postController.getAllPosts);

//Créer un post (notez 'image' qui correspond au name de l'input dans la vue)
router.post('/create', upload.single('image'), postController.createPost);

//Supprimer un post
router.get('/delete/:id', postController.deletePost);

//Liker un post 
router.post('/like/:id', postController.toggleLike);
router.post('/comment/:id', postController.addComment);
module.exports = router;