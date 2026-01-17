module.exports = (req, res, next) => {
    // if the user is not logged in
    if (!req.session || !req.session.user) {
        return res.redirect('/login');
    }
    
    //user is authenticated
    next();
};