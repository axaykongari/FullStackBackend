const express = require('express');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const taskRoutes = require('./routes/taskRoutes');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../swagger.json');
const cronJob = require('./services/cronJob');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

connectDB();

app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// start cron job (it schedules itself)
cronJob.start();

app.get('/', (req, res) => res.json({ ok: true, message: 'Fullstack practical backend' }));

module.exports = app;
