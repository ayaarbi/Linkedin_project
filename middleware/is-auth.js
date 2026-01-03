module.exports = (req, res, next) => {
    // Si la session n'existe pas OU s'il n'y a pas d'utilisateur dans la session
    if (!req.session || !req.session.user) {
        //Accès refusé : on renvoie vers la page de connexion (l'accueil)
        return res.redirect('/login');
    }
    
    //C'est bon, l'utilisateur est connecté, on passe à la suite (le Controller)
    next();
};