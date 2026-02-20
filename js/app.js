// ============================================
// Main App - Init, Routing, Navigation
// ============================================

const App = {
  currentPage: 'pos',

  init() {
    seedDatabase();
    // Apply theme
    const settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
    if (settings.theme) document.documentElement.setAttribute('data-theme', settings.theme);

    // Check auth
    if (Auth.init()) {
      this.onLoginSuccess();
    } else {
      Auth.renderLoginScreen();
    }

    // Hash routing
    window.addEventListener('hashchange', () => this.handleRoute());

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (document.getElementById('login-screen').style.display !== 'none') return;
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(m => m.classList.remove('active'));
      }
      if (e.key === 'F1') { e.preventDefault(); this.navigate('pos'); }
      if (e.key === 'F2') { e.preventDefault(); document.getElementById('pos-search')?.focus(); }
    });

    // Close modals on backdrop click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) overlay.classList.remove('active');
      });
    });
  },

  onLoginSuccess() {
    // Hide login
    Auth.hideLoginScreen();

    // Update sidebar user info
    const user = Auth.currentUser;
    document.getElementById('sidebar-user-name').textContent = user.name;
    document.getElementById('sidebar-user-role').textContent = user.role;
    document.getElementById('sidebar-user-avatar').textContent = Utils.getInitials(user.name);

    // Update store name
    const settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
    document.querySelector('.sidebar-brand h1').textContent = settings.storeName || 'QuickMart POS';

    // Role-based nav visibility
    this.updateNavVisibility();

    // Navigate to default page
    const hash = window.location.hash.slice(1);
    if (hash && Auth.canAccess(hash)) {
      this.navigate(hash);
    } else {
      this.navigate('pos');
    }
  },

  updateNavVisibility() {
    const role = Auth.currentUser?.role;
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      const page = item.dataset.page;
      if (Auth.canAccess(page)) {
        item.style.display = '';
      } else {
        item.style.display = 'none';
      }
    });
  },

  handleRoute() {
    const hash = window.location.hash.slice(1) || 'pos';
    if (Auth.canAccess(hash)) {
      this.showPage(hash);
    } else {
      Utils.showToast('Access denied', 'error');
    }
  },

  navigate(page) {
    if (!Auth.canAccess(page)) {
      Utils.showToast('Access denied for your role', 'error');
      return;
    }
    window.location.hash = page;
    this.showPage(page);
  },

  showPage(page) {
    this.currentPage = page;

    // Update nav
    document.querySelectorAll('.nav-item[data-page]').forEach(item => {
      item.classList.toggle('active', item.dataset.page === page);
    });

    // Show page section
    document.querySelectorAll('.page-section').forEach(section => {
      section.classList.toggle('active', section.id === 'page-' + page);
    });

    // Init page
    if (page === 'pos') POS.init();
    else if (page === 'dashboard') Dashboard.init();
    else if (page === 'inventory') Inventory.init();
    else if (page === 'customers') Customers.init();
    else if (page === 'reports') Reports.init();
    else if (page === 'settings') Settings.init();
  },

  logout() {
    Auth.logout();
    Auth.renderLoginScreen();
  }
};

// ── Initialize on DOM ready ──
document.addEventListener('DOMContentLoaded', () => App.init());
