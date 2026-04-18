// ============================================
// JWT Authentication Middleware
// Verifies Bearer token on protected routes
// ============================================
const jwt = require('jsonwebtoken');
const logger = require('./logger');

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        logger.warn(`Auth failed: No token provided - ${req.method} ${req.originalUrl}`);
        return res.status(401).json({
            success: false,
            error: 'Access denied. No token provided.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        logger.debug(`Auth success: User ${decoded.id} - ${req.method} ${req.originalUrl}`);
        next();
    } catch (error) {
        logger.warn(`Auth failed: Invalid token - ${req.method} ${req.originalUrl}`);
        return res.status(403).json({
            success: false,
            error: 'Invalid or expired token.'
        });
    }
}

module.exports = { authenticateToken };
