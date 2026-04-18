// ============================================
// Habit History Component
// ============================================
const HabitHistory = {
    props: ['habits'],
    emits: ['delete-habit', 'refresh'],
    data() {
        return {
            filter: 'all',
            deleteLoading: null
        };
    },
    computed: {
        filteredHabits() {
            if (this.filter === 'all') return this.habits;
            return this.habits.filter(h => h.category === this.filter);
        },
        categories() {
            const cats = new Set(this.habits.map(h => h.category));
            return ['all', ...cats];
        }
    },
    methods: {
        async handleDelete(id) {
            if (!confirm('Are you sure you want to delete this habit entry?')) return;
            this.deleteLoading = id;
            try {
                await ApiService.deleteHabit(id);
                this.$emit('delete-habit', id);
            } catch (err) {
                alert('Failed to delete: ' + (err.message || 'Unknown error'));
            } finally {
                this.deleteLoading = null;
            }
        },
        formatDate(dateStr) {
            const date = new Date(dateStr);
            const now = new Date();
            const diff = now - date;
            const mins = Math.floor(diff / 60000);
            const hours = Math.floor(diff / 3600000);
            const days = Math.floor(diff / 86400000);

            if (mins < 1) return 'Just now';
            if (mins < 60) return mins + 'm ago';
            if (hours < 24) return hours + 'h ago';
            if (days < 7) return days + 'd ago';
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        },
        getCategoryEmoji(cat) {
            const emojis = {
                health: '💊', productivity: '⚡', fitness: '🏋️',
                mindfulness: '🧘', learning: '📚', social: '👥', other: '✨'
            };
            return emojis[cat] || '✨';
        }
    },
    template: `
        <div class="card">
            <div class="card-header">
                <h2 class="card-title"><span class="icon">📋</span> Habit History</h2>
                <button class="btn btn-secondary btn-sm" @click="$emit('refresh')" id="refresh-habits-btn">
                    🔄 Refresh
                </button>
            </div>

            <!-- Filter Chips -->
            <div class="filter-bar" v-if="habits.length > 0">
                <button
                    v-for="cat in categories"
                    :key="cat"
                    class="filter-chip"
                    :class="{ active: filter === cat }"
                    @click="filter = cat"
                >
                    {{ cat === 'all' ? '🌐 All' : getCategoryEmoji(cat) + ' ' + cat }}
                </button>
            </div>

            <!-- Habit List -->
            <ul class="habit-list" v-if="filteredHabits.length > 0" id="habit-list">
                <li
                    v-for="habit in filteredHabits"
                    :key="habit.id"
                    class="habit-item"
                >
                    <div class="habit-status-dot" :class="habit.status"></div>
                    <div class="habit-info">
                        <div class="habit-name">{{ habit.habit_name }}</div>
                        <div class="habit-meta">
                            <span class="habit-category">
                                {{ getCategoryEmoji(habit.category) }} {{ habit.category }}
                            </span>
                            <span class="habit-streak" v-if="habit.streak_count > 1">
                                🔥 {{ habit.streak_count }} day streak
                            </span>
                            <span>{{ formatDate(habit.logged_at) }}</span>
                        </div>
                        <div class="habit-notes" v-if="habit.notes">{{ habit.notes }}</div>
                        <div class="habit-notes" v-if="habit.goal" style="color: var(--color-primary-light);">
                            🎯 Goal: {{ habit.goal }}
                        </div>
                    </div>
                    <div class="habit-actions">
                        <button
                            class="btn btn-danger btn-sm"
                            @click="handleDelete(habit.id)"
                            :disabled="deleteLoading === habit.id"
                        >
                            <span v-if="deleteLoading === habit.id" class="spinner" style="width:14px;height:14px;"></span>
                            <span v-else>🗑️</span>
                        </button>
                    </div>
                </li>
            </ul>

            <!-- Empty State -->
            <div class="empty-state" v-else>
                <div class="icon">📭</div>
                <p v-if="filter !== 'all'">No habits found in this category.</p>
                <p v-else>No habits logged yet. Start tracking your growth! 🌱</p>
            </div>
        </div>
    `
};
