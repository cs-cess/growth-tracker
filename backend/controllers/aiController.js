// ============================================
// AI Controller
// Handles Google Gemini AI advice generation
// ============================================
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { pool } = require('../config/database');
const logger = require('../middleware/logger');

// Initialize Gemini AI
let genAI;
let model;

function initializeAI() {
    try {
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
            logger.warn('⚠️  Gemini API key not configured. AI features will use fallback responses.');
            return false;
        }
        genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        logger.info('✅ Gemini AI initialized successfully');
        return true;
    } catch (error) {
        logger.error(`Failed to initialize Gemini AI: ${error.message}`);
        return false;
    }
}

// Generate fallback advice when AI is unavailable
function getFallbackAdvice(habitName, category) {
    const adviceMap = {
        health: `🌟 **Encouraging Message:**
You're making a powerful investment in yourself by focusing on "${habitName}"! Every healthy choice you make today builds the foundation for a stronger, more resilient you tomorrow. Keep going — your body and mind will thank you.

💡 **3 Actionable Tips:**
1. **Anchor it to an existing routine** — Link "${habitName}" to something you already do daily (like brushing your teeth or having coffee). This "habit stacking" technique dramatically increases consistency.
2. **Track your streaks visually** — Place a calendar where you can see it and mark each day you complete this habit. The visual chain creates motivation to keep your streak alive.
3. **Start with the 2-minute version** — If you ever feel resistance, commit to just 2 minutes. Often, starting is the hardest part, and momentum will carry you forward.

📜 **Motivational Quote:**
_"Take care of your body. It's the only place you have to live."_ — Jim Rohn`,

        fitness: `🌟 **Encouraging Message:**
Amazing work staying committed to "${habitName}"! Physical discipline is the gateway to mental strength. Every rep, every step, every session is proof that you're capable of more than you think.

💡 **3 Actionable Tips:**
1. **Progressive overload** — Increase intensity by just 1-2% each week. Small, consistent improvements compound into extraordinary results over months.
2. **Schedule it like a meeting** — Block time on your calendar for "${habitName}" and treat it as non-negotiable. The most disciplined people don't rely on motivation — they rely on structure.
3. **Prioritize recovery** — Sleep 7-9 hours, stretch after workouts, and take rest days seriously. Growth happens during recovery, not just during effort.

📜 **Motivational Quote:**
_"The only bad workout is the one that didn't happen."_ — Unknown`,

        productivity: `🌟 **Encouraging Message:**
"${habitName}" shows you're serious about making the most of your time! Productivity isn't about doing more — it's about doing what matters most. You're already on the right track by being intentional.

💡 **3 Actionable Tips:**
1. **Use the Pomodoro Technique** — Work in focused 25-minute blocks followed by 5-minute breaks. After 4 rounds, take a longer 15-30 minute break to recharge.
2. **Eat the frog first** — Tackle your hardest or most important task first thing in the morning when your willpower and focus are at their peak.
3. **Eliminate digital distractions** — Put your phone on Do Not Disturb, close unnecessary browser tabs, and use website blockers during deep work sessions.

📜 **Motivational Quote:**
_"Productivity is never an accident. It is always the result of a commitment to excellence, intelligent planning, and focused effort."_ — Paul J. Meyer`,

        mindfulness: `🌟 **Encouraging Message:**
Wonderful that you're nurturing "${habitName}"! In our fast-paced world, choosing to pause and be present is an act of courage. Even small moments of mindfulness can transform your relationship with stress and bring you closer to inner peace.

💡 **3 Actionable Tips:**
1. **Start with just 5 minutes** — Consistency matters more than duration. Five minutes of daily practice builds a stronger habit than 30 minutes done sporadically.
2. **Use the 4-7-8 breathing technique** — Inhale for 4 seconds, hold for 7 seconds, exhale for 8 seconds. This activates your parasympathetic nervous system and reduces anxiety.
3. **Practice mindful transitions** — Between activities (before meals, after meetings, etc.), take three conscious breaths. This weaves mindfulness into your entire day.

📜 **Motivational Quote:**
_"The present moment is the only moment available to us, and it is the door to all moments."_ — Thich Nhat Hanh`,

        learning: `🌟 **Encouraging Message:**
"${habitName}" reflects a growth mindset that will serve you for life! Every bit of knowledge you gain compounds over time. The fact that you're actively investing in learning puts you ahead of the curve.

💡 **3 Actionable Tips:**
1. **Apply spaced repetition** — Review what you've learned at increasing intervals (1 day, 3 days, 7 days, 14 days). This dramatically improves long-term retention.
2. **Teach what you learn** — Explaining concepts to others (or even to yourself out loud) is one of the most powerful ways to solidify understanding and reveal gaps in your knowledge.
3. **Break it into micro-sessions** — Instead of one long study block, try 3-4 shorter sessions of 20-30 minutes spread throughout the day. Your brain absorbs more with distributed practice.

📜 **Motivational Quote:**
_"An investment in knowledge pays the best interest."_ — Benjamin Franklin`,

        social: `🌟 **Encouraging Message:**
"${habitName}" shows you understand something many overlook — meaningful connections are essential for well-being. By intentionally nurturing relationships, you're building a support network that enriches every area of your life.

💡 **3 Actionable Tips:**
1. **Practice active listening** — In your next conversation, focus entirely on understanding the other person before responding. Put away your phone and make eye contact. People feel valued when truly heard.
2. **Schedule connection time** — Set a recurring reminder to reach out to one person each week. A simple "How are you doing?" text can maintain bonds that might otherwise fade.
3. **Be vulnerable and authentic** — Deeper relationships are built on honesty, not perfection. Share your real experiences and challenges — it invites others to do the same.

📜 **Motivational Quote:**
_"The quality of your life is the quality of your relationships."_ — Tony Robbins`,

        other: `🌟 **Encouraging Message:**
You're doing great with "${habitName}"! The most successful people aren't born with discipline — they build it one day at a time, just like you're doing right now. Every time you show up for this habit, you're proving to yourself that you can follow through.

💡 **3 Actionable Tips:**
1. **Never miss twice** — If you skip a day, that's okay — but make it your rule to never skip two days in a row. One miss is an accident; two is the start of a new (bad) habit.
2. **Celebrate small wins** — After completing "${habitName}", take a moment to acknowledge your effort. This positive reinforcement wires your brain to associate the habit with reward.
3. **Design your environment** — Make the habit easy by removing obstacles and adding cues. Set out what you need the night before, or place visual reminders where you'll see them.

📜 **Motivational Quote:**
_"We are what we repeatedly do. Excellence, then, is not an act, but a habit."_ — Aristotle`
    };

    return adviceMap[category] || adviceMap.other;
}

// POST /api/ai/advice - Get AI advice for a habit
async function getAdvice(req, res, next) {
    try {
        const userId = req.user.id;
        const { habit_name, category, notes } = req.body;

        logger.info(`AI advice requested for habit "${habit_name}" by user ${userId}`);

        // Build a contextual prompt
        const prompt = `You are a supportive growth and discipline coach. A user is tracking their habit: "${habit_name}" (category: ${category || 'general'}).${notes ? ` Additional context: "${notes}".` : ''} 

Please provide:
1. A brief encouraging message (1-2 sentences)
2. 3 specific, actionable tips to maintain and improve this habit
3. A motivational quote related to discipline and growth

Keep the response concise, warm, and practical. Format your response in clear sections.`;

        let aiResponse;
        let isAI = true;

        // Try to use Gemini AI, fall back to pre-written advice if unavailable
        if (model) {
            try {
                logger.debug('Sending request to Gemini AI...');
                const result = await model.generateContent(prompt);
                aiResponse = result.response.text();
                logger.info('Gemini AI response received successfully');
            } catch (aiError) {
                logger.error(`Gemini AI error: ${aiError.message}`);
                aiResponse = getFallbackAdvice(habit_name, category || 'other');
                isAI = false;
            }
        } else {
            aiResponse = getFallbackAdvice(habit_name, category || 'other');
            isAI = false;
            logger.debug('Using fallback advice (AI not configured)');
        }

        // Find the habit_id if the habit exists
        let habitId = null;
        const [habits] = await pool.execute(
            'SELECT id FROM habits WHERE user_id = ? AND habit_name = ? ORDER BY created_at DESC LIMIT 1',
            [userId, habit_name]
        );
        if (habits.length > 0) {
            habitId = habits[0].id;
        }

        // Store AI response in database
        const [insertResult] = await pool.execute(
            'INSERT INTO ai_responses (user_id, habit_id, prompt, response, model) VALUES (?, ?, ?, ?, ?)',
            [userId, habitId, prompt, aiResponse, isAI ? 'gemini-1.5-flash' : 'fallback']
        );

        logger.info(`AI response stored (ID: ${insertResult.insertId}) for user ${userId}`);

        res.json({
            success: true,
            data: {
                id: insertResult.insertId,
                advice: aiResponse,
                habit_name,
                category: category || 'other',
                is_ai: isAI,
                created_at: new Date().toISOString()
            }
        });
    } catch (error) {
        logger.error(`AI advice error: ${error.message}`);
        next(error);
    }
}

// GET /api/ai/history - Get AI advice history
async function getHistory(req, res, next) {
    try {
        const userId = req.user.id;

        const [responses] = await pool.execute(
            `SELECT ar.id, ar.prompt, ar.response, ar.model, ar.created_at,
                    h.habit_name, h.category
             FROM ai_responses ar
             LEFT JOIN habits h ON ar.habit_id = h.id
             WHERE ar.user_id = ?
             ORDER BY ar.created_at DESC
             LIMIT 20`,
            [userId]
        );

        logger.debug(`Retrieved ${responses.length} AI responses for user ${userId}`);

        res.json({
            success: true,
            data: responses,
            count: responses.length
        });
    } catch (error) {
        logger.error(`AI history error: ${error.message}`);
        next(error);
    }
}

module.exports = { getAdvice, getHistory, initializeAI };
