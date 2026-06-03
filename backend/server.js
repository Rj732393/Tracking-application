// server.js - PatliputraLogistics Main Express Server
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB } = require('./config/db');
const trackingRoutes = require('./routes/tracking');
const staffRoutes = require('./routes/staff');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// =============================================
// Middleware
// =============================================
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger (development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
  });
}

// =============================================
// Routes
// =============================================
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'API is running 🚀', timestamp: new Date().toISOString() });
});

app.use('/api/track', trackingRoutes);       // Public: customer tracking
app.use('/api/staff', staffRoutes);           // Staff portal
app.use('/api/admin', adminRoutes);           // Admin panel

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// =============================================
// Start Server
// =============================================
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log('\n🚀  Backend Server Started');
    console.log(`   URL: http://localhost:${PORT}`);
    console.log(`   Health: http://localhost:${PORT}/api/health`);
    console.log(`   Mode: ${process.env.NODE_ENV || 'development'}\n`);
  });
};

startServer();

module.exports = app;
