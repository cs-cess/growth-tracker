// ============================================
// Auth Controller
// Handles user registration and login
// ============================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const logger = require('../middleware/logger');

// POST /api/auth/register
async function register(req, res, next) {
    try {
        const { username, email, password } = req.body;
        logger.info(`Registration attempt for username: ${username}`);

        // Check if user already exists
        const [existingUsers] = await pool.execute(
            'SELECT id FROM users WHERE username = ? OR email = ?',
            [username, email]
        );

        if (existingUsers.length > 0) {
            logger.warn(`Registration failed: User already exists - ${username}`);
            return res.status(409).json({
                success: false,
                error: 'Username or email already registered'
            });
        }

        // Hash password (security fix: never store plain text passwords)
        const salt = await bcrypt.genSalt(12);
        const password_hash = await bcrypt.hash(password, salt);

        // Insert user into database
        const [result] = await pool.execute(
            'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
            [username, email, password_hash]
        );

        // Generate JWT token
        const token = jwt.sign(
            { id: result.insertId, username },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        logger.info(`User registered successfully: ${username} (ID: ${result.insertId})`);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                id: result.insertId,
                username,
                email,
                token
            }
        });
    } catch (error) {
        logger.error(`Registration error: ${error.message}`);
        next(error);
    }
}

// POST /api/auth/login
async function login(req, res, next) {
    try {
        const { username, password } = req.body;
        logger.info(`Login attempt for username: ${username}`);

        // Find user by username
        const [users] = await pool.execute(
            'SELECT id, username, email, password_hash FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            logger.warn(`Login failed: User not found - ${username}`);
            return res.status(401).json({
                success: false,
                error: 'Invalid username or password'
            });
        }

        const user = users[0];

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password_hash);

        if (!isValidPassword) {
            logger.warn(`Login failed: Invalid password - ${username}`);
            return res.status(401).json({
                success: false,
                error: 'Invalid username or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
        );

        logger.info(`User logged in successfully: ${username} (ID: ${user.id})`);

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                id: user.id,
                username: user.username,
                email: user.email,
                token
            }
        });
    } catch (error) {
        logger.error(`Login error: ${error.message}`);
        next(error);
    }
}

module.exports = { register, login };
