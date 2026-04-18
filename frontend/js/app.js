// ============================================
// Growth & Discipline Tracker - Vue App
// Main application initialization
// ============================================
const { createApp } = Vue;

const app = createApp({
    data() {
        return {
            isLoggedIn: false,
            user: null
        };
    },
    created() {
        // Check for existing session
        const savedUser = localStorage.getItem('user');
        const savedToken = localStorage.getItem('token');

        if (savedUser && savedToken) {
            try {
                this.user = JSON.parse(savedUser);
                this.isLoggedIn = true;
                ApiService.setToken(savedToken);
            } catch (e) {
                this.logout();
            }
        }

        // Listen for auth expiry events
        window.addEventListener('auth-expired', () => {
            this.logout();
        });
    },
    methods: {
        onLoginSuccess(userData) {
            this.user = userData;
            this.isLoggedIn = true;
        },
        logout() {
            ApiService.clearToken();
            this.user = null;
            this.isLoggedIn = false;
        }
    },
    template: `
        <div>
            <!-- Show navbar only when logged in -->
            <navbar
                v-if="isLoggedIn"
                :user="user"
                @logout="logout"
            ></navbar>

            <!-- Login or Dashboard -->
            <login-form
                v-if="!isLoggedIn"
                @login-success="onLoginSuccess"
            ></login-form>

            <dashboard
                v-else
                :user="user"
            ></dashboard>
        </div>
    `
});

// Register components
app.component('navbar', Navbar);
app.component('login-form', LoginForm);
app.component('habit-form', HabitForm);
app.component('habit-history', HabitHistory);
app.component('ai-advisor', AIAdvisor);
app.component('dashboard', Dashboard);

// Mount app
app.mount('#app');
