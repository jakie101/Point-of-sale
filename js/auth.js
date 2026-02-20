// ============================================
// Authentication Module
// ============================================

const Auth = {
  currentUser: null,

  init() {
    const saved = sessionStorage.getItem('pos_currentUser');
    if (saved) {
      this.currentUser = JSON.parse(saved);
      return true;
    }
    return false;
  },

  getUsers() {
    return Store.getAll('users');
  },

  login(userId, pin) {
    const user = Store.getById('users', userId);
    if (!user) return { success: false, error: 'User not found' };
    if (user.pin !== pin) return { success: false, error: 'Incorrect PIN' };
    this.currentUser = { id: user.id, name: user.name, role: user.role, email: user.email };
    sessionStorage.setItem('pos_currentUser', JSON.stringify(this.currentUser));
    return { success: true, user: this.currentUser };
  },

  logout() {
    this.currentUser = null;
    sessionStorage.removeItem('pos_currentUser');
  },

  isLoggedIn() {
    return this.currentUser !== null;
  },

  hasRole(role) {
    if (!this.currentUser) return false;
    if (this.currentUser.role === 'admin') return true;
    if (role === 'manager') return this.currentUser.role === 'manager';
    return true;
  },

  canAccess(page) {
    if (!this.currentUser) return false;
    const role = this.currentUser.role;
    if (role === 'admin') return true;
    if (role === 'manager') return page !== 'settings';
    // cashier
    return page === 'pos';
  },

  renderLoginScreen() {
    const users = this.getUsers();
    const loginScreen = document.getElementById('login-screen');
    const select = document.getElementById('login-user-select');
    select.innerHTML = '<option value="">Select User</option>' + users.map(u =>
      `<option value="${u.id}">${u.name} (${u.role})</option>`
    ).join('');
    loginScreen.style.display = 'flex';
    this.pin = '';
    this.updatePinDisplay();
    this.updateClock();
    this._clockInterval = setInterval(() => this.updateClock(), 1000);
  },

  hideLoginScreen() {
    document.getElementById('login-screen').style.display = 'none';
    if (this._clockInterval) clearInterval(this._clockInterval);
  },

  updateClock() {
    const now = new Date();
    const timeEl = document.querySelector('.login-time .time');
    const dateEl = document.querySelector('.login-time .date');
    if (timeEl) timeEl.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (dateEl) dateEl.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  },

  pin: '',

  handlePinKey(key) {
    const errorEl = document.getElementById('login-error');
    errorEl.textContent = '';
    if (key === 'backspace') {
      this.pin = this.pin.slice(0, -1);
    } else if (key === 'enter') {
      this.attemptLogin();
      return;
    } else if (this.pin.length < 4) {
      this.pin += key;
    }
    this.updatePinDisplay();
    if (this.pin.length === 4) {
      setTimeout(() => this.attemptLogin(), 200);
    }
  },

  updatePinDisplay() {
    const dots = document.querySelectorAll('.pin-dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('filled', i < this.pin.length);
      dot.classList.remove('error');
    });
  },

  attemptLogin() {
    const userId = document.getElementById('login-user-select').value;
    if (!userId) {
      document.getElementById('login-error').textContent = 'Please select a user';
      return;
    }
    const result = this.login(userId, this.pin);
    if (result.success) {
      this.hideLoginScreen();
      App.onLoginSuccess();
    } else {
      document.querySelectorAll('.pin-dot').forEach(d => d.classList.add('error'));
      document.getElementById('login-error').textContent = result.error;
      setTimeout(() => {
        this.pin = '';
        this.updatePinDisplay();
      }, 800);
    }
  }
};
