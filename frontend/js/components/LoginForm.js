// ============================================
// Login Form Component
// ============================================
const LoginForm = {
    emits: ['login-success'],
    data() {
        return {
            isRegister: false,
            username: '',
            email: '',
            password: '',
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
                let response;
                if (this.isRegister) {
                    response = await ApiService.register(this.username, this.email, this.password);
                    this.success = 'Registration successful! Logging you in...';
                } else {
                    response = await ApiService.login(this.username, this.password);
                }

                ApiService.setToken(response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data));

                setTimeout(() => {
                    this.$emit('login-success', response.data);
                }, 500);

            } catch (err) {
                this.error = err.message || 'Something went wrong. Please try again.';
            } finally {
                this.loading = false;
            }
        },
        toggleMode() {
            this.isRegister = !this.isRegister;
            this.error = '';
            this.success = '';
        }
    },
    template: `
        <div class="login-container">
            <div class="login-card">
                <div class="login-header">
                    <div class="login-icon">🌱</div>
                    <h1>{{ isRegister ? 'Create Account' : 'Welcome Back' }}</h1>
                    <p>{{ isRegister ? 'Start your growth journey today' : 'Track your habits and grow' }}</p>
                </div>

                <div v-if="error" class="alert alert-error">
                    ⚠️ {{ error }}
                </div>
                <div v-if="success" class="alert alert-success">
                    ✅ {{ success }}
                </div>

                <form @submit.prevent="handleSubmit" id="login-form">
                    <div class="form-group">
                        <label class="form-label" for="login-username">Username</label>
                        <input
                            class="form-input"
                            id="login-username"
                            type="text"
                            v-model="username"
                            placeholder="Enter your username"
                            required
                            minlength="3"
                            :disabled="loading"
                        />
                    </div>

                    <div class="form-group" v-if="isRegister">
                        <label class="form-label" for="login-email">Email</label>
                        <input
                            class="form-input"
                            id="login-email"
                            type="email"
                            v-model="email"
                            placeholder="Enter your email"
                            :required="isRegister"
                            :disabled="loading"
                        />
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="login-password">Password</label>
                        <input
                            class="form-input"
                            id="login-password"
                            type="password"
                            v-model="password"
                            placeholder="Enter your password"
                            required
                            minlength="6"
                            :disabled="loading"
                        />
                    </div>

                    <button
                        class="btn btn-primary btn-lg"
                        type="submit"
                        style="width: 100%; margin-top: 0.5rem;"
                        :disabled="loading"
                        id="login-submit-btn"
                    >
                        <span v-if="loading" class="spinner"></span>
                        {{ loading ? 'Please wait...' : (isRegister ? '🚀 Create Account' : '🔐 Sign In') }}
                    </button>
                </form>

                <div class="login-toggle">
                    {{ isRegister ? 'Already have an account?' : "Don't have an account?" }}
                    <a @click="toggleMode" id="toggle-auth-mode">
                        {{ isRegister ? 'Sign In' : 'Create Account' }}
                    </a>
                </div>
            </div>
        </div>
    `
};
