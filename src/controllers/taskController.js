const Task = require('../models/Task');
const fs = require('fs');
const path = require('path');
const { createObjectCsvWriter } = require('csv-writer');
const nodemailer = require('nodemailer');
const dayjs = require('dayjs');

async function sendMail(subject, text) {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
    await transporter.sendMail({ from: process.env.EMAIL_USER, to: process.env.EMAIL_USER, subject, text });
  } catch (err) {
    console.error('Email error:', err.message);
  }
}

exports.createTask = async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;
    const userId = req.user._id.toString();
    let fileUrl = null;
    if (req.file) {
      const uploadsDir = path.join(__dirname, '..', '..', 'uploads', userId, 'tasks');
      fs.mkdirSync(uploadsDir, { recursive: true });
      const filename = Date.now() + '_' + req.file.originalname;
      const dest = path.join(uploadsDir, filename);
      fs.renameSync(req.file.path, dest);
      fileUrl = `/uploads/${userId}/tasks/${filename}`;
    }
    const task = await Task.create({ userId: req.user._id, title, description, dueDate: dueDate || null, fileUrl });
    // send email
    sendMail('Task Created', `Task "${title}" has been created for ${req.user.email}`);
    // emit socket update
    if (global.io) global.io.emit('taskUpdate', { action: 'created', task });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.listTasks = async (req, res) => {
  try {
    const { status, dueDate } = req.query;
    const q = { userId: req.user._id };
    if (status) q.status = status;
    if (dueDate) q.dueDate = { $eq: new Date(dueDate) };
    const tasks = await Task.find(q).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getTask = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    if (!task) return res.status(404).json({ message: 'Not found' });
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Task.findOneAndUpdate({ _id: id, userId: req.user._id }, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Task not found' });
    if (req.body.status === 'Completed') {
      sendMail('Task Completed', `Task "${updated.title}" marked completed.`);
    }
    if (global.io) global.io.emit('taskUpdate', { action: 'updated', task: updated });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Task.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) return res.status(404).json({ message: 'Task not found' });
    if (deleted.fileUrl) {
      const filePath = path.join(__dirname, '..', '..', deleted.fileUrl);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }
    if (global.io) global.io.emit('taskUpdate', { action: 'deleted', taskId: id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.exportCSV = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user._id });
    const csvPath = path.join(__dirname, '..', '..', 'uploads', `tasks_${req.user._id}.csv`);
    const csvWriter = createObjectCsvWriter({
      path: csvPath,
      header: [
        { id: '_id', title: 'Task ID' },
        { id: 'title', title: 'Title' },
        { id: 'status', title: 'Status' },
        { id: 'createdAt', title: 'Created Date' },
        { id: 'dueDate', title: 'Due Date' },
      ]
    });
    await csvWriter.writeRecords(tasks.map(t => ({
      _id: t._id.toString(),
      title: t.title,
      status: t.status,
      createdAt: dayjs(t.createdAt).format('YYYY-MM-DD HH:mm:ss'),
      dueDate: t.dueDate ? dayjs(t.dueDate).format('YYYY-MM-DD') : ''
    })));
    res.download(csvPath);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
