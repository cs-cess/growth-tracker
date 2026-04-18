// ============================================
// Rate Limiting Middleware
// Prevents API abuse with request throttling
// ============================================
const rateLimit = require('express-rate-limit');
const logger = require('./logger');

// General API rate limiter: 100 requests per 15 minutes
const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many requests. Please try again after 15 minutes.'
    },
    handler: (req, res, next, options) => {
        logger.warn(`Rate limit exceeded: ${req.ip} - ${req.method} ${req.originalUrl}`);
        res.status(options.statusCode).json(options.message);
    }
});

// Stricter AI endpoint limiter: 10 requests per 15 minutes
const aiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'AI advice rate limit reached. Please try again after 15 minutes.'
    },
    handler: (req, res, next, options) => {
        logger.warn(`AI rate limit exceeded: ${req.ip} - ${req.method} ${req.originalUrl}`);
        res.status(options.statusCode).json(options.message);
    }
});

// Auth rate limiter: 5 attempts per 15 minutes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many login attempts. Please try again after 15 minutes.'
    },
    handler: (req, res, next, options) => {
        logger.warn(`Auth rate limit exceeded: ${req.ip}`);
        res.status(options.statusCode).json(options.message);
    }
});

module.exports = { generalLimiter, aiLimiter, authLimiter };
