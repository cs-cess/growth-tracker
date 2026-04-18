// ============================================
// Navbar Component
// ============================================
const Navbar = {
    props: ['user'],
    emits: ['logout'],
    template: `
        <nav class="navbar">
            <div class="navbar-brand">
                <div class="navbar-logo">🌱</div>
                <span class="navbar-title">Growth & Discipline Tracker</span>
            </div>
            <div class="navbar-user" v-if="user">
                <span class="navbar-username">Welcome, <span>{{ user.username }}</span></span>
                <button class="btn btn-secondary btn-sm" @click="$emit('logout')" id="logout-btn">
                    🚪 Logout
                </button>
            </div>
        </nav>
    `
};
