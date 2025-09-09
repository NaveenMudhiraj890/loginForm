const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import routes
const authRoutes = require('./routes/auth.routes'); // Your existing auth routes
const apiRoutes = require('./routes/api'); // New CRM data routes

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes); // Your existing auth routes
app.use('/api', apiRoutes); // New CRM data routes

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'CRM API Server is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/*', // Your existing auth endpoints
      users: '/api/users',
      customers: '/api/customers',
      projects: '/api/projects',
      tasks: '/api/tasks',
      dashboard: '/api/dashboard/stats'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server listening on port ${PORT}`);
  console.log(`📱 Frontend URL: ${process.env.CORS_ORIGIN}`);
  console.log(`🌐 API available at: http://localhost:${PORT}/api`);
});