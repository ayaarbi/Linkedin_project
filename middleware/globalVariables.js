const Notification = require('../models/Notification'); 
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

        //counting unread messages
        const msgCount = await Message.countDocuments({
            recipient: userId,
            read: false
        });

        res.locals.unreadNotifs = notifCount;
        res.locals.unreadMsgs = msgCount;
        
    } catch (err) {
        console.error("Middleware global middleware error:", err);
        res.locals.unreadNotifs = 0;
        res.locals.unreadMsgs = 0;
    }

    next();
};