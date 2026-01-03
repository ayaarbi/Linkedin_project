require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const path = require('path');
const socialRoutes = require('./routes/socialRoutes');
const searchRoutes = require('./routes/searchRoutes');
const globalVariables = require('./middleware/globalVariables');

// Import des routes
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const profileRoutes = require('./routes/profileRoutes');
const jobRoutes = require('./routes/jobRoutes');

const app = express();

// 1. Connexion à la Base de Données
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connecté à MongoDB'))
  .catch(err => console.error('❌ Erreur MongoDB:', err));

// 2. Configuration EJS
app.set('views', path.join(__dirname, 'views')); 
app.set('view engine', 'ejs');

// 3. Middlewares (Traitement des données)
app.use(express.static(path.join(__dirname, 'public'))); // Fichiers CSS/JS/Images
app.use(express.urlencoded({ extended: true })); // Pour lire les formulaires POST
app.use(express.json()); // Pour lire le JSON (Ajax)

// 4. Configuration de la Session (Stockée dans MongoDB)
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 jour
}));

// Middleware Global pour rendre l'utilisateur accessible dans toutes les vues EJS
app.use((req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
});
app.use(globalVariables);

// 5. Routes
app.use('/', authRoutes);
app.use('/posts', postRoutes);
app.use('/profile', profileRoutes);
app.use('/jobs', jobRoutes);
app.use('/social', socialRoutes);
app.use('/search', searchRoutes);

// Page d'accueil (Redirection)
app.get('/', (req, res) => {
    if (req.session.user) {
        res.redirect('/posts');
    } else {
        res.redirect('/login');
    }
});

// Démarrage serveur
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Serveur lancé sur http://localhost:${PORT}`);
});