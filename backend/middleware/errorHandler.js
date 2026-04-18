// ============================================
// Centralized Error Handling Middleware
// Catches all errors and returns formatted response
// ============================================
const logger = require('./logger');

function errorHandler(err, req, res, next) {
    // Log the full error
    logger.error(`Error: ${err.message}`, {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        stack: err.stack
    });

    // Determine status code
    const statusCode = err.statusCode || err.status || 500;

    // Build error response
    const errorResponse = {
        success: false,
        error: statusCode === 500 ? 'Internal server error' : err.message
    };

    // Include stack trace in development
    if (process.env.NODE_ENV === 'development') {
        errorResponse.stack = err.stack;
        errorResponse.details = err.message;
    }

    res.status(statusCode).json(errorResponse);
}

// 404 handler
function notFoundHandler(req, res) {
    logger.warn(`404 Not Found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        error: `Route ${req.method} ${req.originalUrl} not found`
    });
}

module.exports = { errorHandler, notFoundHandler };
