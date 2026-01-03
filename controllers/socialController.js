const User = require('../models/User');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

async function checkWritePermission(me, target) {
    
    const iFollowHim = me.following.some(id => id.toString() === target._id.toString());
    const heFollowsMe = target.following.some(id => id.toString() === me._id.toString());
    const isMutual = iFollowHim && heFollowsMe;

    const hasHistory = await Message.exists({
        $or: [
            { sender: me._id, recipient: target._id },
            { sender: target._id, recipient: me._id }
        ]
    });

    let canWrite = false;
    let reason = "";
    console.log(`Permission Check: Moi(${me.role}) vs Cible(${target.role}) | History: ${!!hasHistory} | Mutual: ${isMutual}`);

    if (!hasHistory) {
     
        if (target.role === 'company') {
    
            if (me.role === 'company') {
                 if (isMutual) canWrite = true;
                 else reason = "B2B : Abonnement mutuel requis";
            } 
            else {
                 canWrite = false;
                 reason = "L'entreprise doit envoyer le premier message";
            }
        }

        else {
            if (me.role === 'company') {
                 if (iFollowHim) canWrite = true;
                 else reason = "Vous devez suivre le candidat pour initier";
            }
            else {
                 if (isMutual) canWrite = true;
                 else reason = "Abonnement mutuel requis entre candidats";
            }
        }
    } 
    

    else {
        if (isMutual) {
            canWrite = true;
        } else {
            if (!iFollowHim) {
                reason = "Vous ne suivez plus cet utilisateur. Suivez-le pour répondre";
            } else if (!heFollowsMe) {
                reason = "Cet utilisateur ne vous suit plus . Discussion fermée";
            }
        }
    }
    return { canWrite, reason };
}

//Afficher la conversation
exports.getChat = async (req, res) => {
    try {
        const myId = req.session.user._id;
        const targetId = req.params.id;
        const targetUser = await User.findById(targetId);
        const currentUser = await User.findById(myId);

        if (!targetUser) return res.redirect('/profile');

        const messages = await Message.find({
            $or: [
                { sender: myId, recipient: targetId },
                { sender: targetId, recipient: myId }
            ]
        }).sort({ createdAt: 1 });

        await Message.updateMany(
            { sender: targetId, recipient: myId, read: false },
            { $set: { read: true } }
        );

        const permission = await checkWritePermission(currentUser, targetUser);
        res.render('chat/room', { 
            pageTitle: 'Discussion',
            otherUser: targetUser,
            currentUser: currentUser,
            messages: messages,
            canWrite: permission.canWrite, 
            reason: permission.reason     
        });

    } catch (err) {
        console.error("Erreur getChat:", err);
        res.redirect('/profile/' + req.params.id);
    }
};

//Envoyer un msg
exports.sendMessage = async (req, res) => {
    try {
        const myId = req.session.user._id;
        const targetId = req.params.id;
        const { content } = req.body;

        const me = await User.findById(myId);
        const target = await User.findById(targetId);
        const permission = await checkWritePermission(me, target);

        if (!permission.canWrite) {
            console.log("Tentative de message bloquée :", permission.reason);
            return res.redirect(`/social/chat/${targetId}`);
        }

        if (content && content.trim() !== '') {
            await Message.create({
                sender: myId,
                recipient: targetId,
                content: content,
                read: false
            });
        }
        res.redirect(`/social/chat/${targetId}`);

    } catch (err) {
        console.error("Erreur sendMessage:", err);
        res.redirect(`/social/chat/${req.params.id}`);
    }
};

//Inbox
exports.getInbox = async (req, res) => {
    try {
        const myId = req.session.user._id;
        const allMessages = await Message.find({
            $or: [{ sender: myId }, { recipient: myId }]
        })
        .sort({ createdAt: -1 }).populate('sender').populate('recipient');

        const conversationsMap = new Map();

        allMessages.forEach(msg => {
            if (!msg.sender || !msg.recipient) return;
            const isMeSender = msg.sender._id.toString() === myId.toString();
            const otherUser = isMeSender ? msg.recipient : msg.sender;
            const otherUserId = otherUser._id.toString();
            if (!conversationsMap.has(otherUserId)) {
                conversationsMap.set(otherUserId, {
                    user: otherUser,
                    lastMessage: msg
                });
            }
        });
        const conversations = Array.from(conversationsMap.values());
        const currentUser = await User.findById(myId);
        res.render('chat/inbox', {
            pageTitle: 'Mes messages',
            conversations: conversations,
            currentUser: currentUser
        });

    } catch (err) {
        console.error("Erreur Inbox:", err);
        res.redirect('/profile');
    }
};

exports.toggleFollow = async (req, res) => {
    try {
        const myId = req.session.user._id;
        const targetId = req.params.id;
        const me = await User.findById(myId);
        const targetUser = await User.findById(targetId);
        const isFollowing = me.following.includes(targetId);

        if (isFollowing) {
            me.following.pull(targetId);
            targetUser.followers.pull(myId);

            await Notification.findOneAndDelete({
                sender: myId,
                recipient: targetId,
                type: 'follow'
            });

        } else {
            me.following.push(targetId);
            targetUser.followers.push(myId);
            const existingNotif = await Notification.findOne({
                sender: myId,
                recipient: targetId,
                type: 'follow'
            });

            if (!existingNotif) {
                await Notification.create({
                    recipient: targetId,
                    sender: myId,
                    type: 'follow',
                    message: `a commencé à vous suivre`, 
                    read: false
                });
            }
        }
        await me.save();
        await targetUser.save();
        req.session.user = me; 

        const referer = req.get('Referer');
        if (referer && referer.includes('/chat/')) {
            res.redirect(referer); 
        } else {
            res.redirect('/profile/' + targetId);
        }

    } catch (err) {
        console.log(err);
        res.redirect('/');
    }
};