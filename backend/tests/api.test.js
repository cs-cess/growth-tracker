// ============================================
// API Tests - Jest + Supertest
// Growth & Discipline Tracker
// ============================================
const request = require('supertest');

const BASE_URL = 'http://localhost:3000';
let authToken = '';
let testHabitId = '';
const testUser = {
    username: 'testuser_' + Date.now(),
    email: `testuser_${Date.now()}@test.com`,
    password: 'Test123!'
};

describe('Growth Tracker API Tests', () => {

    // ========================================
    // Health Check
    // ========================================
    describe('GET /api/health', () => {
        it('should return health status', async () => {
            const res = await request(BASE_URL).get('/api/health');
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.message).toContain('running');
            console.log('✅ Health check passed');
        });
    });

    // ========================================
    // Authentication Tests
    // ========================================
    describe('POST /api/auth/register', () => {
        it('should register a new user', async () => {
            const res = await request(BASE_URL)
                .post('/api/auth/register')
                .send(testUser);
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.token).toBeDefined();
            authToken = res.body.data.token;
            console.log('✅ User registration passed');
        });

        it('should reject duplicate username', async () => {
            const res = await request(BASE_URL)
                .post('/api/auth/register')
                .send(testUser);
            expect(res.status).toBe(409);
            expect(res.body.success).toBe(false);
            console.log('✅ Duplicate user rejection passed');
        });

        it('should reject invalid email', async () => {
            const res = await request(BASE_URL)
                .post('/api/auth/register')
                .send({ username: 'test2', email: 'invalid', password: 'Test123!' });
            expect(res.status).toBe(400);
            console.log('✅ Email validation passed');
        });

        it('should reject short password', async () => {
            const res = await request(BASE_URL)
                .post('/api/auth/register')
                .send({ username: 'test3', email: 'test3@test.com', password: '12' });
            expect(res.status).toBe(400);
            console.log('✅ Password validation passed');
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login with correct credentials', async () => {
            const res = await request(BASE_URL)
                .post('/api/auth/login')
                .send({ username: testUser.username, password: testUser.password });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.token).toBeDefined();
            authToken = res.body.data.token;
            console.log('✅ Login passed');
        });

        it('should reject wrong password', async () => {
            const res = await request(BASE_URL)
                .post('/api/auth/login')
                .send({ username: testUser.username, password: 'wrongpass' });
            expect(res.status).toBe(401);
            console.log('✅ Wrong password rejection passed');
        });
    });

    // ========================================
    // Habit CRUD Tests
    // ========================================
    describe('POST /api/habits', () => {
        it('should create a new habit', async () => {
            const res = await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    habit_name: 'Morning Meditation',
                    category: 'mindfulness',
                    status: 'completed',
                    notes: 'Did 10 minutes of guided meditation',
                    goal: 'Meditate every morning for 30 days'
                });
            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.habit_name).toBe('Morning Meditation');
            testHabitId = res.body.data.id;
            console.log('✅ Habit creation passed');
        });

        it('should reject habit without auth', async () => {
            const res = await request(BASE_URL)
                .post('/api/habits')
                .send({ habit_name: 'Test Habit' });
            expect(res.status).toBe(401);
            console.log('✅ Auth requirement passed');
        });

        it('should validate habit_name is required', async () => {
            const res = await request(BASE_URL)
                .post('/api/habits')
                .set('Authorization', `Bearer ${authToken}`)
                .send({ category: 'health' });
            expect(res.status).toBe(400);
            console.log('✅ Habit validation passed');
        });
    });

    describe('GET /api/habits', () => {
        it('should get all habits for user', async () => {
            const res = await request(BASE_URL)
                .get('/api/habits')
                .set('Authorization', `Bearer ${authToken}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            expect(res.body.data.length).toBeGreaterThan(0);
            console.log('✅ Get habits passed');
        });
    });

    describe('PUT /api/habits/:id', () => {
        it('should update a habit', async () => {
            const res = await request(BASE_URL)
                .put(`/api/habits/${testHabitId}`)
                .set('Authorization', `Bearer ${authToken}`)
                .send({ notes: 'Updated notes - extended to 15 minutes' });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            console.log('✅ Habit update passed');
        });
    });

    describe('GET /api/habits/stats', () => {
        it('should get habit statistics', async () => {
            const res = await request(BASE_URL)
                .get('/api/habits/stats')
                .set('Authorization', `Bearer ${authToken}`);
            expect(res.status).toBe(200);
            expect(res.body.data.total_habits).toBeDefined();
            console.log('✅ Stats endpoint passed');
        });
    });

    // ========================================
    // AI Advice Tests
    // ========================================
    describe('POST /api/ai/advice', () => {
        it('should get AI advice for a habit', async () => {
            const res = await request(BASE_URL)
                .post('/api/ai/advice')
                .set('Authorization', `Bearer ${authToken}`)
                .send({
                    habit_name: 'Morning Meditation',
                    category: 'mindfulness',
                    notes: 'Want to build consistency'
                });
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(res.body.data.advice).toBeDefined();
            console.log('✅ AI advice passed');
        });
    });

    describe('GET /api/ai/history', () => {
        it('should get AI advice history', async () => {
            const res = await request(BASE_URL)
                .get('/api/ai/history')
                .set('Authorization', `Bearer ${authToken}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            expect(Array.isArray(res.body.data)).toBe(true);
            console.log('✅ AI history passed');
        });
    });

    // ========================================
    // Delete Tests (cleanup)
    // ========================================
    describe('DELETE /api/habits/:id', () => {
        it('should delete a habit', async () => {
            const res = await request(BASE_URL)
                .delete(`/api/habits/${testHabitId}`)
                .set('Authorization', `Bearer ${authToken}`);
            expect(res.status).toBe(200);
            expect(res.body.success).toBe(true);
            console.log('✅ Habit deletion passed');
        });

        it('should return 404 for non-existent habit', async () => {
            const res = await request(BASE_URL)
                .delete('/api/habits/999999')
                .set('Authorization', `Bearer ${authToken}`);
            expect(res.status).toBe(404);
            console.log('✅ 404 handling passed');
        });
    });

    // ========================================
    // Security Tests
    // ========================================
    describe('Security Tests', () => {
        it('should reject invalid JWT token', async () => {
            const res = await request(BASE_URL)
                .get('/api/habits')
                .set('Authorization', 'Bearer invalid_token_here');
            expect(res.status).toBe(403);
            console.log('✅ Invalid JWT rejection passed');
        });

        it('should return 404 for unknown routes', async () => {
            const res = await request(BASE_URL).get('/api/unknown');
            expect(res.status).toBe(404);
            console.log('✅ 404 route handling passed');
        });

        it('should have security headers', async () => {
            const res = await request(BASE_URL).get('/api/health');
            expect(res.headers['x-content-type-options']).toBe('nosniff');
            console.log('✅ Security headers passed');
        });
    });
});
