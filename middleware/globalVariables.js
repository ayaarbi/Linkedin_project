const Notification = require('../models/Notification'); // Adapte le chemin si besoin
const Message = require('../models/Message');

module.exports = async (req, res, next) => {
    if (!req.session.user) {
        res.locals.unreadNotifs = 0;
        res.locals.unreadMsgs = 0;
        return next();
    }

    try {
        const userId = req.session.user._id;

        const notifCount = await Notification.countDocuments({
            recipient: userId,
            read: false
        });

        //compter les msgs non lus reçus
        const msgCount = await Message.countDocuments({
            recipient: userId,
            read: false
        });

        //"res.locals" => rend ces variables disponibles dans toutes les vues EJS 
        res.locals.unreadNotifs = notifCount;
        res.locals.unreadMsgs = msgCount;
        
    } catch (err) {
        console.error("Erreur middleware global:", err);
        res.locals.unreadNotifs = 0;
        res.locals.unreadMsgs = 0;
    }

    next();
};