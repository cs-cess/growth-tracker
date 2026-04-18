// ============================================
// Dashboard Component
// Main layout that orchestrates all components
// ============================================
const Dashboard = {
    props: ['user'],
    data() {
        return {
            habits: [],
            stats: {
                total_habits: 0,
                completed_today: 0,
                best_streak: 0,
                categories: []
            },
            loading: true
        };
    },
    async mounted() {
        await this.loadData();
    },
    methods: {
        async loadData() {
            this.loading = true;
            try {
                const [habitsRes, statsRes] = await Promise.all([
                    ApiService.getHabits(),
                    ApiService.getStats()
                ]);
                this.habits = habitsRes.data;
                this.stats = statsRes.data;
            } catch (err) {
                console.error('Failed to load data:', err);
            } finally {
                this.loading = false;
            }
        },
        onHabitCreated(habit) {
            this.habits.unshift(habit);
            this.loadStats();
        },
        onDeleteHabit(id) {
            this.habits = this.habits.filter(h => h.id !== id);
            this.loadStats();
        },
        async loadStats() {
            try {
                const response = await ApiService.getStats();
                this.stats = response.data;
            } catch (err) {
                console.error('Failed to load stats:', err);
            }
        },
        async refreshHabits() {
            try {
                const response = await ApiService.getHabits();
                this.habits = response.data;
            } catch (err) {
                console.error('Failed to refresh habits:', err);
            }
        }
    },
    template: `
        <div class="container">
            <!-- Stats Row -->
            <div class="stats-row" id="stats-row">
                <div class="stat-card">
                    <div class="stat-icon">📊</div>
                    <div class="stat-value">{{ stats.total_habits }}</div>
                    <div class="stat-label">Total Habits</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">✅</div>
                    <div class="stat-value">{{ stats.completed_today }}</div>
                    <div class="stat-label">Completed Today</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🔥</div>
                    <div class="stat-value">{{ stats.best_streak }}</div>
                    <div class="stat-label">Best Streak</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🏷️</div>
                    <div class="stat-value">{{ stats.categories?.length || 0 }}</div>
                    <div class="stat-label">Categories</div>
                </div>
            </div>

            <!-- Main Grid -->
            <div class="dashboard-grid">
                <!-- Left Column: Habit Form + AI Advisor -->
                <div>
                    <habit-form
                        @habit-created="onHabitCreated"
                        style="margin-bottom: 1.5rem;"
                    ></habit-form>

                    <ai-advisor></ai-advisor>
                </div>

                <!-- Right Column: Habit History -->
                <div>
                    <habit-history
                        :habits="habits"
                        @delete-habit="onDeleteHabit"
                        @refresh="refreshHabits"
                    ></habit-history>
                </div>
            </div>
        </div>
    `
};
