// ============================================
// Input Validation Middleware
// Uses express-validator for sanitization
// ============================================
const { body, validationResult } = require('express-validator');
const logger = require('./logger');

// Validation rules for user registration
const registerValidation = [
    body('username')
        .trim()
        .isLength({ min: 3, max: 50 })
        .withMessage('Username must be between 3 and 50 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores')
        .escape(),
    body('email')
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long')
];

// Validation rules for user login
const loginValidation = [
    body('username')
        .trim()
        .notEmpty()
        .withMessage('Username is required')
        .escape(),
    body('password')
        .notEmpty()
        .withMessage('Password is required')
];

// Validation rules for habit creation
const habitValidation = [
    body('habit_name')
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Habit name must be between 1 and 100 characters')
        .escape(),
    body('category')
        .optional()
        .isIn(['health', 'productivity', 'fitness', 'mindfulness', 'learning', 'social', 'other'])
        .withMessage('Invalid category'),
    body('status')
        .optional()
        .isIn(['completed', 'missed', 'in_progress'])
        .withMessage('Invalid status'),
    body('notes')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Notes cannot exceed 500 characters'),
    body('goal')
        .optional()
        .trim()
        .isLength({ max: 255 })
        .withMessage('Goal cannot exceed 255 characters')
];

// Validation rules for habit update (all optional)
const habitUpdateValidation = [
    body('habit_name')
        .optional()
        .trim()
        .isLength({ min: 1, max: 100 })
        .withMessage('Habit name must be between 1 and 100 characters')
        .escape(),
    body('category')
        .optional()
        .isIn(['health', 'productivity', 'fitness', 'mindfulness', 'learning', 'social', 'other'])
        .withMessage('Invalid category'),
    body('status')
        .optional()
        .isIn(['completed', 'missed', 'in_progress'])
        .withMessage('Invalid status'),
    body('notes')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Notes cannot exceed 500 characters'),
    body('goal')
        .optional()
        .trim()
        .isLength({ max: 255 })
        .withMessage('Goal cannot exceed 255 characters')
];

// Validation rules for AI advice request
const aiAdviceValidation = [
    body('habit_name')
        .trim()
        .notEmpty()
        .withMessage('Habit name is required for AI advice')
        .isLength({ max: 100 })
        .escape(),
    body('category')
        .optional()
        .trim()
        .escape(),
    body('notes')
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage('Notes cannot exceed 500 characters')
];

// Middleware to check validation results
function validate(req, res, next) {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => err.msg);
        logger.debug(`Validation failed: ${JSON.stringify(errorMessages)}`);
        return res.status(400).json({
            success: false,
            errors: errorMessages
        });
    }
    next();
}

module.exports = {
    registerValidation,
    loginValidation,
    habitValidation,
    habitUpdateValidation,
    aiAdviceValidation,
    validate
};
