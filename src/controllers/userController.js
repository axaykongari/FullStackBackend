const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = new User({ name, email, password });
    await user.save();
    res.json({ message: 'User registered', user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    const match = await user.comparePassword(password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, image: user.image } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const userId = req.user._id.toString();
    const uploadsDir = path.join(__dirname, '..', '..', 'uploads', userId);
    fs.mkdirSync(uploadsDir, { recursive: true });
    const outPath = path.join(uploadsDir, 'profile.jpg');
    await sharp(req.file.path).resize(200, 200).toFile(outPath);
    // remove temp multer file
    fs.unlinkSync(req.file.path);
    const dbPath = `/uploads/${userId}/profile.jpg`;
    req.user.image = dbPath;
    await req.user.save();
    res.json({ message: 'Profile image uploaded', image: dbPath });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
