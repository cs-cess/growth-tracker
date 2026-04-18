// ============================================
// Habit Form Component
// ============================================
const HabitForm = {
    emits: ['habit-created'],
    data() {
        return {
            habitName: '',
            category: 'other',
            status: 'completed',
            notes: '',
            goal: '',
            loading: false,
            error: '',
            success: ''
        };
    },
    methods: {
        async handleSubmit() {
            this.error = '';
            this.success = '';
            this.loading = true;

            try {
                const response = await ApiService.createHabit({
                    habit_name: this.habitName,
                    category: this.category,
                    status: this.status,
                    notes: this.notes,
                    goal: this.goal || null
                });

                this.success = `"${this.habitName}" logged successfully! 🎉`;
                Toast.success(`"${this.habitName}" logged successfully! 🎉`);
                this.$emit('habit-created', response.data);

                // Reset form
                this.habitName = '';
                this.notes = '';
                this.goal = '';
                this.status = 'completed';

                setTimeout(() => { this.success = ''; }, 3000);

            } catch (err) {
                this.error = err.message || 'Failed to log habit';
                Toast.error(this.error);
            } finally {
                this.loading = false;
            }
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
                <h2 class="card-title"><span class="icon">✍️</span> Log Habit</h2>
            </div>

            <div v-if="error" class="alert alert-error">⚠️ {{ error }}</div>
            <div v-if="success" class="alert alert-success">{{ success }}</div>

            <form @submit.prevent="handleSubmit" id="habit-form">
                <div class="form-group">
                    <label class="form-label" for="habit-name">Habit / Activity Name</label>
                    <input
                        class="form-input"
                        id="habit-name"
                        type="text"
                        v-model="habitName"
                        placeholder="e.g., Morning Meditation, Read 30 mins, Exercise..."
                        required
                        maxlength="100"
                        :disabled="loading"
                    />
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label class="form-label" for="habit-category">Category</label>
                        <select class="form-select" id="habit-category" v-model="category" :disabled="loading">
                            <option value="health">💊 Health</option>
                            <option value="productivity">⚡ Productivity</option>
                            <option value="fitness">🏋️ Fitness</option>
                            <option value="mindfulness">🧘 Mindfulness</option>
                            <option value="learning">📚 Learning</option>
                            <option value="social">👥 Social</option>
                            <option value="other">✨ Other</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="habit-status">Status</label>
                        <select class="form-select" id="habit-status" v-model="status" :disabled="loading">
                            <option value="completed">✅ Completed</option>
                            <option value="in_progress">🔄 In Progress</option>
                            <option value="missed">❌ Missed</option>
                        </select>
                    </div>
                </div>

                <div class="form-group">
                    <label class="form-label" for="habit-goal">Goal (optional)</label>
                    <input
                        class="form-input"
                        id="habit-goal"
                        type="text"
                        v-model="goal"
                        placeholder="e.g., 30 days streak, 5x per week..."
                        maxlength="255"
                        :disabled="loading"
                    />
                </div>

                <div class="form-group">
                    <label class="form-label" for="habit-notes">Notes (optional)</label>
                    <textarea
                        class="form-textarea"
                        id="habit-notes"
                        v-model="notes"
                        placeholder="How did it go? Any reflections..."
                        maxlength="500"
                        :disabled="loading"
                    ></textarea>
                </div>

                <button
                    class="btn btn-primary"
                    type="submit"
                    style="width: 100%;"
                    :disabled="loading || !habitName.trim()"
                    id="submit-habit-btn"
                >
                    <span v-if="loading" class="spinner"></span>
                    {{ loading ? 'Logging...' : '📝 Log Habit' }}
                </button>
            </form>
        </div>
    `
};
