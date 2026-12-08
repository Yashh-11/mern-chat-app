require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const { initSocket } = require('./socket/socketHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const messageRoutes = require('./routes/messageRoutes');
const meetingRoutes = require('./routes/meetingRoutes');

// Connect to MongoDB before anything else
connectDB();

const app = express();
const server = http.createServer(app);

// Socket.IO with CORS so the React dev server can connect
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// ---- Global middleware ---------------------------------------------
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded chat images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---- Routes ---------------------------------------------------------
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MERN Chat App API is running',
    endpoints: ['/api/auth', '/api/users', '/api/messages', '/api/meetings'],
  });
});

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', uptime: process.uptime() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/meetings', meetingRoutes);

// ---- 404 handler ----------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// ---- Central error handler -----------------------------------------
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[error]', err.message);

  // Multer file-size / type errors
  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, message: messages.join(', ') });
  }

  // Duplicate key (e.g. email already registered)
  if (err.code === 11000) {
    return res.status(409).json({ success: false, message: 'That value is already taken' });
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// ---- Start ----------------------------------------------------------
initSocket(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n[server] MERN Chat API + Socket.IO listening on http://localhost:${PORT}`);
  console.log(`[server] Allowing requests from ${process.env.CLIENT_URL || 'http://localhost:3000'}\n`);
});

// Fail loudly instead of silently hanging
process.on('unhandledRejection', (err) => {
  console.error('[server] Unhandled rejection:', err.message);
});
