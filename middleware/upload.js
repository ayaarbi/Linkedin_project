const multer = require('multer');
const path = require('path');

//Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads'); 
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

//accept only pictures and videos
const fileFilter = (req, file, cb) => {
    if (file.fieldname === "photo") {
        if (!file.mimetype.startsWith('image/')) {
            return cb(new Error('Only images are allowed for the photo !'), false);
        }
    } else if (file.fieldname === "videoCV") {
        if (!file.mimetype.startsWith('video/')) {
            return cb(new Error('Only videos are allowed for the CV !'), false);
        }
    }
    cb(null, true);
};

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
    fileFilter: fileFilter
});

module.exports = upload;