// ============================================
// AI Advisor Component
// ============================================
const AIAdvisor = {
    data() {
        return {
            habitName: '',
            category: 'other',
            notes: '',
            advice: null,
            loading: false,
            error: '',
            activeTab: 'ask',
            history: [],
            historyLoading: false
        };
    },
    methods: {
        async getAdvice() {
            if (!this.habitName.trim()) return;

            this.error = '';
            this.loading = true;
            this.advice = null;

            try {
                const response = await ApiService.getAIAdvice(
                    this.habitName,
                    this.category,
                    this.notes
                );
                this.advice = response.data;
                Toast.success('AI advice generated successfully! 🧠');
            } catch (err) {
                this.error = err.message || 'Failed to get AI advice';
                Toast.error(this.error);
            } finally {
                this.loading = false;
            }
        },
        async loadHistory() {
            this.historyLoading = true;
            try {
                const response = await ApiService.getAIHistory();
                this.history = response.data;
            } catch (err) {
                console.error('Failed to load AI history:', err);
            } finally {
                this.historyLoading = false;
            }
        },
        switchTab(tab) {
            this.activeTab = tab;
            if (tab === 'history') {
                this.loadHistory();
            }
        },
        formatDate(dateStr) {
            return new Date(dateStr).toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            });
        }
    },
    template: `
        <div class="card ai-card">
            <div class="card-header">
                <h2 class="card-title"><span class="icon">🤖</span> AI Growth Advisor</h2>
            </div>

            <!-- Tabs -->
            <div class="tab-nav">
                <button
                    class="tab-btn"
                    :class="{ active: activeTab === 'ask' }"
                    @click="switchTab('ask')"
                    id="ai-tab-ask"
                >
                    ✨ Get Advice
                </button>
                <button
                    class="tab-btn"
                    :class="{ active: activeTab === 'history' }"
                    @click="switchTab('history')"
                    id="ai-tab-history"
                >
                    📜 History
                </button>
            </div>

            <!-- Ask Tab -->
            <div v-if="activeTab === 'ask'">
                <div v-if="error" class="alert alert-error">⚠️ {{ error }}</div>

                <form @submit.prevent="getAdvice" id="ai-advice-form">
                    <div class="form-group">
                        <label class="form-label" for="ai-habit-name">What habit do you need advice on?</label>
                        <input
                            class="form-input"
                            id="ai-habit-name"
                            type="text"
                            v-model="habitName"
                            placeholder="e.g., Morning Exercise, Reading, Meditation..."
                            required
                            :disabled="loading"
                        />
                    </div>

                    <div class="form-row">
                        <div class="form-group">
                            <label class="form-label" for="ai-category">Category</label>
                            <select class="form-select" id="ai-category" v-model="category" :disabled="loading">
                                <option value="health">💊 Health</option>
                                <option value="productivity">⚡ Productivity</option>
                                <option value="fitness">🏋️ Fitness</option>
                                <option value="mindfulness">🧘 Mindfulness</option>
                                <option value="learning">📚 Learning</option>
                                <option value="social">👥 Social</option>
                                <option value="other">✨ Other</option>
                            </select>
                        </div>
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="ai-notes">Additional context (optional)</label>
                        <textarea
                            class="form-textarea"
                            id="ai-notes"
                            v-model="notes"
                            placeholder="Tell the AI more about your situation..."
                            maxlength="500"
                            :disabled="loading"
                        ></textarea>
                    </div>

                    <button
                        class="btn btn-ai"
                        type="submit"
                        style="width: 100%;"
                        :disabled="loading || !habitName.trim()"
                        id="get-ai-advice-btn"
                    >
                        <span v-if="loading" class="spinner"></span>
                        {{ loading ? 'AI is thinking...' : '🧠 Get AI Advice' }}
                    </button>
                </form>

                <!-- AI Loading Animation -->
                <div v-if="loading" class="ai-loading">
                    <div class="ai-loading-dots">
                        <span></span><span></span><span></span>
                    </div>
                    <span style="color: var(--text-muted); font-size: 0.85rem;">
                        Analyzing your habits and generating personalized advice...
                    </span>
                </div>

                <!-- AI Response -->
                <div v-if="advice && !loading" class="ai-response" id="ai-response">
                    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                        <span style="font-size: 1.2rem;">🤖</span>
                        <strong style="color: var(--color-accent);">AI Advisor</strong>
                        <span v-if="advice.is_ai" style="font-size: 0.7rem; padding: 2px 8px; background: rgba(161, 140, 209, 0.2); border-radius: 10px; color: var(--text-accent);">
                            Gemini AI
                        </span>
                        <span v-else style="font-size: 0.7rem; padding: 2px 8px; background: rgba(102, 126, 234, 0.2); border-radius: 10px; color: var(--color-primary-light);">
                            Smart Advice
                        </span>
                    </div>
                    {{ advice.advice }}
                </div>
            </div>

            <!-- History Tab -->
            <div v-if="activeTab === 'history'">
                <div v-if="historyLoading" class="ai-loading">
                    <div class="spinner spinner-lg"></div>
                    <span style="color: var(--text-muted);">Loading history...</span>
                </div>

                <div v-else-if="history.length > 0" style="max-height: 400px; overflow-y: auto;">
                    <div v-for="item in history" :key="item.id" class="ai-history-item">
                        <div class="ai-history-habit">
                            🤖 Advice for: {{ item.habit_name || 'Unknown Habit' }}
                        </div>
                        <div class="ai-history-text">{{ item.response }}</div>
                        <div class="ai-history-date">
                            {{ formatDate(item.created_at) }} · {{ item.model }}
                        </div>
                    </div>
                </div>

                <div v-else class="empty-state">
                    <div class="icon">🤖</div>
                    <p>No AI advice history yet. Ask for advice to get started!</p>
                </div>
            </div>
        </div>
    `
};
