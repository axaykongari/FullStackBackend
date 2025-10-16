require('dotenv').config();
const http = require('http');
const app = require('./src/app');
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
const io = require('socket.io')(server, { cors: { origin: process.env.CORS_ORIGIN || '*' } });

// attach io globally for simple access in controllers/services
global.io = io;

io.on('connection', (socket) => {
  console.log('Socket connected:', socket.id);
  socket.on('disconnect', () => console.log('Socket disconnected', socket.id));
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
