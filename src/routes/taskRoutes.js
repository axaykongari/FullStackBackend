const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ dest: 'tmp/' });
const { protect } = require('../middlewares/auth');
const taskCtrl = require('../controllers/taskController');

router.post('/', protect, upload.single('file'), taskCtrl.createTask);
router.get('/', protect, taskCtrl.listTasks);
router.get('/:id', protect, taskCtrl.getTask);
router.get('/export', protect, taskCtrl.exportCSV);
router.patch('/:id', protect, taskCtrl.updateTask);
router.delete('/:id', protect, taskCtrl.deleteTask);

module.exports = router;
