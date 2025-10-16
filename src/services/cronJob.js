const cron = require('node-cron');
const Task = require('../models/Task');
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
    console.error('Cron email error:', err.message);
  }
}

const job = {
  start: () => {
    // runs every day at 08:00 server time
    cron.schedule('0 8 * * *', async () => {
      try {
        const start = dayjs().startOf('day').toDate();
        const end = dayjs().endOf('day').toDate();
        const tasks = await Task.find({ dueDate: { $gte: start, $lte: end } });
        if (tasks.length) {
          tasks.forEach(t => {
            sendMail('Task Reminder', `Reminder: "${t.title}" is due today.`);
          });
        }
      } catch (err) {
        console.error('Cron job error', err.message);
      }
    }, { scheduled: true });
    console.log('Cron job scheduled (daily at 08:00)');
  }
};

module.exports = job;
