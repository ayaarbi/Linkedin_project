require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const path = require('path');
const socialRoutes = require('./routes/socialRoutes');
const searchRoutes = require('./routes/searchRoutes');
const globalVariables = require('./middleware/globalVariables');

// Import routes
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const profileRoutes = require('./routes/profileRoutes');
const jobRoutes = require('./routes/jobRoutes');

const app = express();

// 1. Connexion to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected MongoDB'))
  .catch(err => console.error('Error MongoDB:', err));

// 2. EJS Configuration
app.set('views', path.join(__dirname, 'views')); 
app.set('view engine', 'ejs');

// 3. Middlewares 
app.use(express.static(path.join(__dirname, 'public'))); //CSS/JS/Images Files
app.use(express.urlencoded({ extended: true })); // for POST form data
app.use(express.json()); // for JSON data

// 4. Session Configuration (stocked in MongoDB)
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI }),
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 jday
}));

// Global Middleware for making the user accessible in all EJS views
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

// Welcome page (Redirection)
app.get('/', (req, res) => {
    if (req.session.user) {
        res.redirect('/posts');
    } else {
        res.redirect('/login');
    }
});

// starting server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Serveur lancé sur http://localhost:${PORT}`);
});