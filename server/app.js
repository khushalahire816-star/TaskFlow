const express = require('express');
const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"])
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';

// CORS configuration for the React frontend
app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Parse cookies from incoming requests
app.use(cookieParser());

// Authentication routes
app.use('/api/auth', authRoutes);

// Task routes
app.use('/api/tasks', taskRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'TaskFlow backend server is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = app;
