require("dotenv").config();
const express = require('express');
const cors = require('cors');
const db = require('./src/config/db');

// Import Routes
const authRoutes = require('./src/routes/authRoutes');
const interviewRoutes = require('./src/routes/interviewRoutes');
const sarvamRoutes = require('./src/routes/sarvamRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Routes
app.get('/', (req, res) => {
  res.send('AI Interview Pro Backend is Running');
});

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'Node Backend', port: PORT });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', require('./src/routes/adminRoutes'));
app.use('/api/interviews', interviewRoutes);
app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/courses', require('./src/routes/courseRoutes'));
app.use('/api/compiler', require('./src/routes/compilerRoutes'));
app.use('/api/dsa', require('./src/routes/dsaRoutes'));
app.use('/api/voice', require('./src/routes/voiceRoutes'));
app.use('/api/sarvam', sarvamRoutes);



// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Server Error' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  
  // Test DB Connection
  db.query('SELECT NOW()', (err, res) => {
    if (err) {
      console.error('Database connection error:', err);
    } else {
      console.log('Database connected successfully:', res.rows[0].now);
    }
  });
});
