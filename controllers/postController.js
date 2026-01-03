const Post = require('../models/Post');
const fs = require('fs');
const path = require('path');

//Afficher le Feed d'accueil
exports.getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find().populate('author')
            .populate({
                path: 'comments.author',
                select: 'firstname lastname photo' 
            }).sort({ createdAt: -1 });

        res.render('feed', { 
            posts: posts, 
            currentUser: req.session.user,
            pageTitle: 'Fil d\'actualité'
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Erreur serveur");
    }
};

//create d'un Post
exports.createPost = async (req, res) => {
    try {
        const { content } = req.body;
        let imageUrl = '';

        if (req.file) {
            imageUrl = '/uploads/' + req.file.filename;
        }

        const newPost = new Post({
            content: content,
            image: imageUrl,
            author: req.session.user._id
        });
        await newPost.save();
        res.redirect('/posts'); 

    } catch (err) {
        console.error(err);
        res.redirect('/posts');
    }
};

//Supprimer un Post
exports.deletePost = async (req, res) => {
    try {
        const postId = req.params.id;
        const post = await Post.findById(postId);

        if (post.author.toString() !== req.session.user._id.toString()) {
            return res.status(403).send("Non autorisé");
        }

        if (post.image) {
            const imagePath = path.join(__dirname, '../public', post.image);
            if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        }

        await Post.findByIdAndDelete(postId);
        res.redirect('/posts');

    } catch (err) {
        console.error(err);
        res.redirect('/posts');
    }
};

// Liker/Unliker (AJAX)
exports.toggleLike = async (req, res) => {
    try {
        const postId = req.params.id;
        const userId = req.session.user._id;
        const post = await Post.findById(postId);
        
        //verifier si l'utilisateur a deja fai t un like
        const index = post.likes.indexOf(userId);
        if (index === -1) {
            post.likes.push(userId);
        } else {
            //deja like => unlike
            post.likes.splice(index, 1);
        }
        await post.save();

        res.json({ likesCount: post.likes.length, liked: index === -1 });

    } catch (err) {
        res.status(500).json({ error: 'Erreur' });
    }
};

//Ajout d'un comment
exports.addComment = async (req, res) => {
    try {
        const postId = req.params.id;
        const { text } = req.body; 
        const post = await Post.findById(postId);

        const newComment = {
            text: text,
            author: req.session.user._id,
            date: new Date()
        };
        post.comments.push(newComment);
        await post.save();
        res.redirect('/posts'); 

    } catch (err) {
        console.error(err);
        res.redirect('/posts');
    }
};