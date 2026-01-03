const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');
const Message = require('../models/Message');
const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const pdf = require('html-pdf-node');

//voir le profil
exports.getMyProfile = async (req, res) => {
    try {
        const userId = req.session.user._id;
        const user = await User.findById(userId); 
        const posts = await Post.find({ author: userId }).sort({ createdAt: -1 }).populate('author');

        res.render('profile/show', { 
            profileUser: user,
            currentUser: user, // Important pour la cohérence
            posts: posts,
            isOwner: true,
            pageTitle: 'Mon Profil'
        });
    } catch (err) {
        console.error(err);
        res.redirect('/posts');
    }
};


//voir profil d'un autre
exports.getUserProfile = async (req, res) => {
    try {
        const userId = req.params.id; 
        const user = await User.findById(userId);
        if (!user) return res.redirect('/posts');
        const posts = await Post.find({ author: userId }).sort({ createdAt: -1 }).populate('author');
        let currentUser = null;
        if (req.session.user) {
            currentUser = await User.findById(req.session.user._id);
        }

        const isOwner = currentUser && currentUser._id.toString() === userId.toString();

        let canChat = false;
        let isFollowing = false;
        let hasReceivedMessage = false; 
        if (currentUser && !isOwner) {
            isFollowing = currentUser.following.some(id => id.toString() === userId.toString());
            const heFollowsMe = user.following.some(id => id.toString() === currentUser._id.toString());
            const isMutual = isFollowing && heFollowsMe;

            hasReceivedMessage = await Message.exists({ 
                sender: userId, 
                recipient: currentUser._id 
            });
            const conversationExists = await Message.exists({
                $or: [
                    { sender: currentUser._id, recipient: userId },
                    { sender: userId, recipient: currentUser._id }
                ]
            });

            if (!conversationExists) {
                if (currentUser.role === 'company' && user.role === 'candidate') {
                    canChat = isFollowing;
                } 
                else if (currentUser.role === 'candidate' && user.role === 'company') {
                    canChat = false; 
                } 
                else {
                    canChat = isMutual; 
                }
            } else {
                canChat = isMutual;
            }
        }

        res.render('profile/show', { 
            profileUser: user, 
            currentUser: currentUser, 
            posts: posts,
            isOwner: isOwner, 
            isFollowing: isFollowing,
            canChat: canChat,
            hasReceivedMessage: hasReceivedMessage, 
            pageTitle: `${user.firstname || user.companyName}`
        });

    } catch (err) {
        console.error("Erreur getUserProfile:", err);
        res.redirect('/posts');
    }
};

//Afficher le formulaire d'edit
exports.getEditProfile = async (req, res) => {
    try {
        const user = await User.findById(req.session.user._id);
        res.render('profile/edit-profile', { 
            currentUser: user, 
            pageTitle: 'Modifier mon profil' 
        });
    } catch (err) {
        console.error(err);
        res.redirect('/profile');
    }
};


exports.updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.session.user._id);
        const { 
            bio, firstname, lastname, 
            companyName, location, website, employeesCount, creationDate,
            skills, experiences, 
            new_exp_role, new_exp_company, new_exp_startDate, new_exp_endDate, new_exp_description
        } = req.body;
        user.bio = bio;
        if (req.files) {
            if (req.files['photo']) user.photo = '/uploads/' + req.files['photo'][0].filename;
            if (req.files['videoCV']) user.videoCV = '/uploads/' + req.files['videoCV'][0].filename;
        }

        if (user.role === 'company') {
            user.companyName = companyName;
            user.location = location;
            user.website = website;
            user.employeesCount = employeesCount;
            if(creationDate) user.creationDate = creationDate;
        } else {
            user.firstname = firstname;
            user.lastname = lastname;

            if (skills && typeof skills === 'object') {
                user.skills = Object.values(skills);
            }

            if (experiences && typeof experiences === 'object') {
                user.experiences = Object.values(experiences);
            }

            if (new_exp_role && new_exp_role.trim() !== '') {
                user.experiences.push({
                    role: new_exp_role,
                    company: new_exp_company,
                    startDate: new_exp_startDate,
                    endDate: new_exp_endDate || null,
                    description: new_exp_description,
                    current: !new_exp_endDate 
                });
            }
        }

        await user.save();
        req.session.user = user; 
        res.redirect('/profile');

    } catch (err) {
        console.error("Erreur update:", err);
        res.redirect('/profile/edit');
    }
};

//Supprimer media
exports.deleteMedia = async (req, res) => {
    try {
        const { type } = req.body; 
        const user = await User.findById(req.session.user._id);
        if (type === 'photo') {
            user.photo = 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y';
        } 
        else if (type === 'videoCV') {
            if (user.videoCV) {
                const filePath = path.join(__dirname, '../public', user.videoCV);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath); 
            }
            user.videoCV = '';
        }
        await user.save();
        req.session.user = user; 
        
        res.json({ success: true });

    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false });
    }
};

//generation de PDF
exports.downloadCV = async (req, res) => {
    try {
        const targetUserId = req.params.id || req.session.user._id;
        const user = await User.findById(targetUserId);
        
        const isOwner = req.session.user._id.toString() === user._id.toString();
        const isCompany = req.session.user.role === 'company';

        if (!isOwner && !isCompany) {
            return res.redirect('/profile');
        }

        let templatePath = path.join(__dirname, '../views/profile/cv_template.ejs');

        const htmlContent = await ejs.renderFile(templatePath, { user: user });
        const options = { format: 'A4', printBackground: true };
        const file = { content: htmlContent };

        const pdfBuffer = await pdf.generatePdf(file, options);
            
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="CV_${user.firstname}_${user.lastname}.pdf"`);
        res.send(pdfBuffer);

    } catch (err) {
        console.error(err);
        res.redirect('/profile');
    }
};

//Affichage des notis
exports.getNotifications = async (req, res) => {
    try {
        const userId = req.session.user._id;
        const currentUser = await User.findById(userId);
        const notifs = await Notification.find({ recipient: userId }).populate('sender').populate('relatedJob').sort({ createdAt: -1 });
        await Notification.updateMany(
            { recipient: userId, read: false },
            { $set: { read: true } }
        );

        res.render('notifications/notif', { 
            notifications: notifs, 
            pageTitle: 'Mes Notifications',
            currentUser: currentUser, 
            unreadCount: 0 
        });

    } catch (err) {
        console.error("Erreur notifs:", err);
        res.redirect('/profile');
    }
};

// reply to notif
exports.replyToNotification = async (req, res) => {
    try {
        const { recipientId, message } = req.body;
        const senderId = req.session.user._id;
        await Message.create({
            sender: senderId,       
            recipient: recipientId, 
            content: message,       
            read: false
        });
        res.redirect(`/social/chat/${recipientId}`);

    } catch (err) {
        console.error("Erreur réponse:", err);
        res.redirect('/profile/notifications');
    }
};