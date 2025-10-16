const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'tmp/' });
const { register, login, uploadImage } = require('../controllers/userController');
const { protect } = require('../middlewares/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/upload', protect, upload.single('image'), uploadImage);

module.exports = router;
