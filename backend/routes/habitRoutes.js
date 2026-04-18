// ============================================
// Habit Routes
// ============================================
const express = require('express');
const router = express.Router();
const { getHabits, createHabit, updateHabit, deleteHabit, getStats } = require('../controllers/habitController');
const { authenticateToken } = require('../middleware/auth');
const { habitValidation, habitUpdateValidation, validate } = require('../middleware/validator');

// All habit routes require authentication
router.use(authenticateToken);

// GET /api/habits/stats - Get habit statistics
router.get('/stats', getStats);

// GET /api/habits - Get all habits
router.get('/', getHabits);

// POST /api/habits - Create new habit
router.post('/', habitValidation, validate, createHabit);

// PUT /api/habits/:id - Update habit
router.put('/:id', habitUpdateValidation, validate, updateHabit);

// DELETE /api/habits/:id - Delete habit
router.delete('/:id', deleteHabit);

module.exports = router;
