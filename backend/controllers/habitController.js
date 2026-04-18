// ============================================
// Habit Controller
// Handles CRUD operations for habits
// ============================================
const { pool } = require('../config/database');
const logger = require('../middleware/logger');

// GET /api/habits - Get all habits for authenticated user
async function getHabits(req, res, next) {
    try {
        const userId = req.user.id;
        logger.debug(`Fetching habits for user ${userId}`);

        const [habits] = await pool.execute(
            `SELECT id, habit_name, category, status, notes, streak_count, goal, logged_at, created_at
             FROM habits
             WHERE user_id = ?
             ORDER BY logged_at DESC`,
            [userId]
        );

        logger.info(`Retrieved ${habits.length} habits for user ${userId}`);

        res.json({
            success: true,
            data: habits,
            count: habits.length
        });
    } catch (error) {
        logger.error(`Get habits error: ${error.message}`);
        next(error);
    }
}

// POST /api/habits - Create a new habit entry
async function createHabit(req, res, next) {
    try {
        const userId = req.user.id;
        const { habit_name, category, status, notes, goal } = req.body;

        logger.debug(`Creating habit "${habit_name}" for user ${userId}`);

        // Calculate streak - check if user logged same habit yesterday
        let streak_count = 1;
        const [previousLogs] = await pool.execute(
            `SELECT streak_count FROM habits
             WHERE user_id = ? AND habit_name = ? AND status = 'completed'
             AND DATE(logged_at) = DATE(NOW() - INTERVAL 1 DAY)
             ORDER BY logged_at DESC LIMIT 1`,
            [userId, habit_name]
        );

        if (previousLogs.length > 0 && status !== 'missed') {
            streak_count = previousLogs[0].streak_count + 1;
        }

        const [result] = await pool.execute(
            `INSERT INTO habits (user_id, habit_name, category, status, notes, streak_count, goal)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [userId, habit_name, category || 'other', status || 'completed', notes || null, streak_count, goal || null]
        );

        const [newHabit] = await pool.execute(
            'SELECT * FROM habits WHERE id = ?',
            [result.insertId]
        );

        logger.info(`Habit created: "${habit_name}" (ID: ${result.insertId}) for user ${userId} | Streak: ${streak_count}`);

        res.status(201).json({
            success: true,
            message: 'Habit logged successfully',
            data: newHabit[0]
        });
    } catch (error) {
        logger.error(`Create habit error: ${error.message}`);
        next(error);
    }
}

// PUT /api/habits/:id - Update a habit
async function updateHabit(req, res, next) {
    try {
        const userId = req.user.id;
        const habitId = req.params.id;
        const { habit_name, category, status, notes, goal } = req.body;

        logger.debug(`Updating habit ${habitId} for user ${userId}`);

        // Verify ownership
        const [existing] = await pool.execute(
            'SELECT id FROM habits WHERE id = ? AND user_id = ?',
            [habitId, userId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Habit not found or access denied'
            });
        }

        await pool.execute(
            `UPDATE habits SET
                habit_name = COALESCE(?, habit_name),
                category = COALESCE(?, category),
                status = COALESCE(?, status),
                notes = COALESCE(?, notes),
                goal = COALESCE(?, goal)
             WHERE id = ? AND user_id = ?`,
            [habit_name || null, category || null, status || null, notes || null, goal || null, habitId, userId]
        );

        const [updatedHabit] = await pool.execute(
            'SELECT * FROM habits WHERE id = ?',
            [habitId]
        );

        logger.info(`Habit updated: ID ${habitId} for user ${userId}`);

        res.json({
            success: true,
            message: 'Habit updated successfully',
            data: updatedHabit[0]
        });
    } catch (error) {
        logger.error(`Update habit error: ${error.message}`);
        next(error);
    }
}

// DELETE /api/habits/:id - Delete a habit
async function deleteHabit(req, res, next) {
    try {
        const userId = req.user.id;
        const habitId = req.params.id;

        logger.debug(`Deleting habit ${habitId} for user ${userId}`);

        const [result] = await pool.execute(
            'DELETE FROM habits WHERE id = ? AND user_id = ?',
            [habitId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: 'Habit not found or access denied'
            });
        }

        logger.info(`Habit deleted: ID ${habitId} for user ${userId}`);

        res.json({
            success: true,
            message: 'Habit deleted successfully'
        });
    } catch (error) {
        logger.error(`Delete habit error: ${error.message}`);
        next(error);
    }
}

// GET /api/habits/stats - Get habit statistics
async function getStats(req, res, next) {
    try {
        const userId = req.user.id;

        const [totalHabits] = await pool.execute(
            'SELECT COUNT(*) as total FROM habits WHERE user_id = ?',
            [userId]
        );

        const [completedToday] = await pool.execute(
            `SELECT COUNT(*) as today FROM habits
             WHERE user_id = ? AND status = 'completed' AND DATE(logged_at) = CURDATE()`,
            [userId]
        );

        const [bestStreak] = await pool.execute(
            'SELECT MAX(streak_count) as best_streak FROM habits WHERE user_id = ?',
            [userId]
        );

        const [categoryBreakdown] = await pool.execute(
            `SELECT category, COUNT(*) as count
             FROM habits WHERE user_id = ?
             GROUP BY category ORDER BY count DESC`,
            [userId]
        );

        res.json({
            success: true,
            data: {
                total_habits: totalHabits[0].total,
                completed_today: completedToday[0].today,
                best_streak: bestStreak[0].best_streak || 0,
                categories: categoryBreakdown
            }
        });
    } catch (error) {
        logger.error(`Get stats error: ${error.message}`);
        next(error);
    }
}

module.exports = { getHabits, createHabit, updateHabit, deleteHabit, getStats };
