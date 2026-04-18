// ============================================
// API Service Layer
// Handles all HTTP requests to the backend
// ============================================
const API_BASE = 'http://localhost:3000/api';

const ApiService = {
    token: localStorage.getItem('token') || null,

    // Set auth token
    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    },

    // Clear auth token
    clearToken() {
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },

    // Get headers with auth
    getHeaders() {
        const headers = { 'Content-Type': 'application/json' };
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        return headers;
    },

    // Generic request handler
    async request(method, endpoint, body = null) {
        const config = {
            method,
            headers: this.getHeaders(),
        };

        if (body && method !== 'GET') {
            config.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(`${API_BASE}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw {
                    status: response.status,
                    message: data.error || data.errors?.join(', ') || 'Request failed',
                    data
                };
            }

            return data;
        } catch (error) {
            if (error.status === 401 || error.status === 403) {
                this.clearToken();
                window.dispatchEvent(new Event('auth-expired'));
            }
            throw error;
        }
    },

    // ========================================
    // Auth Endpoints
    // ========================================
    register(username, email, password) {
        return this.request('POST', '/auth/register', { username, email, password });
    },

    login(username, password) {
        return this.request('POST', '/auth/login', { username, password });
    },

    // ========================================
    // Habit Endpoints
    // ========================================
    getHabits() {
        return this.request('GET', '/habits');
    },

    createHabit(habitData) {
        return this.request('POST', '/habits', habitData);
    },

    updateHabit(id, habitData) {
        return this.request('PUT', `/habits/${id}`, habitData);
    },

    deleteHabit(id) {
        return this.request('DELETE', `/habits/${id}`);
    },

    getStats() {
        return this.request('GET', '/habits/stats');
    },

    // ========================================
    // AI Endpoints
    // ========================================
    getAIAdvice(habitName, category, notes) {
        return this.request('POST', '/ai/advice', {
            habit_name: habitName,
            category,
            notes
        });
    },

    getAIHistory() {
        return this.request('GET', '/ai/history');
    },

    // ========================================
    // Health Check
    // ========================================
    healthCheck() {
        return this.request('GET', '/health');
    }
};
