// ============================================
// AI Routes
// ============================================
const express = require('express');
const router = express.Router();
const { getAdvice, getHistory } = require('../controllers/aiController');
const { authenticateToken } = require('../middleware/auth');
const { aiAdviceValidation, validate } = require('../middleware/validator');
const { aiLimiter } = require('../middleware/rateLimiter');

// All AI routes require authentication
router.use(authenticateToken);

// POST /api/ai/advice - Get AI advice (with stricter rate limiting)
router.post('/advice', aiLimiter, aiAdviceValidation, validate, getAdvice);

// GET /api/ai/history - Get AI advice history
router.get('/history', getHistory);

module.exports = router;
