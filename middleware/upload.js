const multer = require('multer');
const path = require('path');

//Configuration du stockage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads'); 
    },
    filename: (req, file, cb) => {
        // On renomme le fichier pour éviter les doublons
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

//Filtre pour accepter images et vidéos
const fileFilter = (req, file, cb) => {
    if (file.fieldname === "photo") {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Seules les images sont autorisées pour la photo !'), false);
        }
    } else if (file.fieldname === "videoCV") {
        if (!file.mimetype.startsWith('video/')) {
            return cb(new Error('Seules les vidéos sont autorisées pour le CV !'), false);
        }
    }
    cb(null, true);
};

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, //se limiter à 50MB pour video
    fileFilter: fileFilter
});

module.exports = upload;