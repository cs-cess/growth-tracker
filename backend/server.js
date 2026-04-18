// ============================================
// Growth & Discipline Tracker - Express Server
// SE2 Final Lab - Main Entry Point
// ============================================
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const logger = require('./middleware/logger');
const { generalLimiter } = require('./middleware/rateLimiter');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { testConnection } = require('./config/database');
const { initializeAI } = require('./controllers/aiController');

// Import routes
const authRoutes = require('./routes/authRoutes');
const habitRoutes = require('./routes/habitRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// Security Middleware
// ============================================
// Helmet adds security headers (X-Frame-Options, CSP, etc.)
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: false // Disabled for development
}));

// CORS configuration - allow frontend access
app.use(cors({
    origin: ['http://localhost:8080', 'http://127.0.0.1:8080', 'http://localhost:5500', 'http://127.0.0.1:5500', 'http://localhost:3000', 'http://127.0.0.1:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

// ============================================
// General Middleware
// ============================================
// Rate limiting - applies to all routes
app.use(generalLimiter);

// Request logging with Morgan → piped to Winston
app.use(morgan('combined', {
    stream: { write: (message) => logger.info(message.trim()) }
}));

// Body parsing
app.use(express.json({ limit: '10kb' })); // Limit body size for security
app.use(express.urlencoded({ extended: true }));

// ============================================
// Serve Frontend Static Files
// ============================================
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ============================================
// API Routes
// ============================================
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/ai', aiRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Growth Tracker API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// ============================================
// Error Handling
// ============================================
app.use(notFoundHandler);
app.use(errorHandler);

// ============================================
// Server Startup
// ============================================
async function startServer() {
    logger.info('🚀 Starting Growth & Discipline Tracker API...');

    // Test database connection
    const dbConnected = await testConnection();
    if (!dbConnected) {
        logger.warn('⚠️  Database not connected. Some features may not work.');
    }

    // Initialize AI
    initializeAI();

    // Start listening
    app.listen(PORT, () => {
        logger.info(`✅ Server running on http://localhost:${PORT}`);
        logger.info(`📱 Frontend: http://localhost:${PORT}`);
        logger.info(`🔌 API Base: http://localhost:${PORT}/api`);
        logger.info(`🏥 Health Check: http://localhost:${PORT}/api/health`);
        logger.info(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
}

startServer();

module.exports = app; // Export for testing
