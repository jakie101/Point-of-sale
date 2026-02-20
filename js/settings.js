// ============================================
// Settings Management
// ============================================

const Settings = {
  currentSection: 'store',

  init() {
    this.renderNav();
    this.showSection('store');
  },

  renderNav() {
    document.querySelectorAll('.settings-nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.section === this.currentSection);
    });
  },

  showSection(section) {
    this.currentSection = section;
    this.renderNav();
    document.querySelectorAll('.settings-section').forEach(s => s.classList.toggle('active', s.id === 'settings-' + section));
    if (section === 'store') this.loadStoreSettings();
    else if (section === 'tax') this.loadTaxSettings();
    else if (section === 'receipt') this.loadReceiptSettings();
    else if (section === 'users') this.loadUserSettings();
    else if (section === 'system') this.loadSystemSettings();
  },

  getSettings() {
    return JSON.parse(localStorage.getItem('pos_settings') || '{}');
  },

  saveSettings(updates) {
    const settings = this.getSettings();
    Object.assign(settings, updates);
    localStorage.setItem('pos_settings', JSON.stringify(settings));
    Utils.showToast('Settings saved', 'success');
  },

  loadStoreSettings() {
    const s = this.getSettings();
    const el = id => document.getElementById(id);
    if (el('setting-store-name')) el('setting-store-name').value = s.storeName || '';
    if (el('setting-store-address')) el('setting-store-address').value = s.storeAddress || '';
    if (el('setting-store-phone')) el('setting-store-phone').value = s.storePhone || '';
    if (el('setting-currency')) el('setting-currency').value = s.currency || 'KSh';
  },

  saveStoreSettings() {
    this.saveSettings({
      storeName: document.getElementById('setting-store-name').value,
      storeAddress: document.getElementById('setting-store-address').value,
      storePhone: document.getElementById('setting-store-phone').value,
      currency: document.getElementById('setting-currency').value
    });
    // Update sidebar brand
    const brand = document.querySelector('.sidebar-brand h1');
    if (brand) brand.textContent = document.getElementById('setting-store-name').value || 'QuickMart POS';
  },

  loadTaxSettings() {
    const s = this.getSettings();
    const el = id => document.getElementById(id);
    if (el('setting-tax-enabled')) el('setting-tax-enabled').checked = s.taxEnabled !== false;
    if (el('setting-tax-rate')) el('setting-tax-rate').value = s.taxRate || 16;
    if (el('setting-tax-name')) el('setting-tax-name').value = s.taxName || 'VAT';
  },

  saveTaxSettings() {
    this.saveSettings({
      taxEnabled: document.getElementById('setting-tax-enabled').checked,
      taxRate: parseFloat(document.getElementById('setting-tax-rate').value) || 16,
      taxName: document.getElementById('setting-tax-name').value || 'VAT'
    });
  },

  loadReceiptSettings() {
    const s = this.getSettings();
    const el = id => document.getElementById(id);
    if (el('setting-receipt-header')) el('setting-receipt-header').value = s.receiptHeader || '';
    if (el('setting-receipt-footer')) el('setting-receipt-footer').value = s.receiptFooter || '';
  },

  saveReceiptSettings() {
    this.saveSettings({
      receiptHeader: document.getElementById('setting-receipt-header').value,
      receiptFooter: document.getElementById('setting-receipt-footer').value
    });
  },

  loadUserSettings() {
    const users = Store.getAll('users');
    const tbody = document.getElementById('users-tbody');
    if (!tbody) return;
    tbody.innerHTML = users.map(u => `<tr>
      <td><div class="user-cell"><div class="avatar">${Utils.getInitials(u.name)}</div><div><div class="font-medium">${u.name}</div><div class="text-xs text-tertiary">${u.email || ''}</div></div></div></td>
      <td><span class="badge badge-${u.role === 'admin' ? 'danger' : u.role === 'manager' ? 'warning' : 'primary'}">${u.role}</span></td>
      <td><span class="font-mono text-sm">****</span></td>
      <td><div class="table-actions" style="opacity:1"><button class="btn btn-ghost btn-sm" onclick="Settings.editUser('${u.id}')">Edit</button><button class="btn btn-ghost btn-sm text-danger" onclick="Settings.deleteUser('${u.id}')">Delete</button></div></td>
    </tr>`).join('');
  },

  showAddUser() {
    document.getElementById('user-modal-title').textContent = 'Add User';
    document.getElementById('user-form').reset();
    document.getElementById('user-edit-id').value = '';
    document.getElementById('user-modal').classList.add('active');
  },

  editUser(id) {
    const u = Store.getById('users', id);
    if (!u) return;
    document.getElementById('user-modal-title').textContent = 'Edit User';
    document.getElementById('user-edit-id').value = u.id;
    document.getElementById('user-edit-name').value = u.name;
    document.getElementById('user-edit-email').value = u.email || '';
    document.getElementById('user-edit-role').value = u.role;
    document.getElementById('user-edit-pin').value = '';
    document.getElementById('user-modal').classList.add('active');
  },

  saveUser() {
    const id = document.getElementById('user-edit-id').value;
    const data = {
      name: document.getElementById('user-edit-name').value.trim(),
      email: document.getElementById('user-edit-email').value.trim(),
      role: document.getElementById('user-edit-role').value
    };
    const pin = document.getElementById('user-edit-pin').value.trim();
    if (!data.name) { Utils.showToast('Name required', 'error'); return; }
    if (id) {
      if (pin) data.pin = pin;
      Store.update('users', id, data);
      Utils.showToast('User updated', 'success');
    } else {
      if (!pin || pin.length !== 4) { Utils.showToast('4-digit PIN required', 'error'); return; }
      data.pin = pin;
      Store.create('users', data);
      Utils.showToast('User added', 'success');
    }
    document.getElementById('user-modal').classList.remove('active');
    this.loadUserSettings();
  },

  async deleteUser(id) {
    if (await Utils.confirm('Delete this user?')) {
      Store.delete('users', id);
      Utils.showToast('User deleted', 'success');
      this.loadUserSettings();
    }
  },

  loadSystemSettings() {
    const s = this.getSettings();
    const el = id => document.getElementById(id);
    if (el('setting-low-stock')) el('setting-low-stock').value = s.lowStockThreshold || 10;
    if (el('setting-auto-lock')) el('setting-auto-lock').value = s.autoLockMinutes || 15;
    if (el('setting-theme-toggle')) el('setting-theme-toggle').checked = (s.theme || 'dark') === 'light';
  },

  toggleTheme() {
    const s = this.getSettings();
    const newTheme = s.theme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    this.saveSettings({ theme: newTheme });
  },

  saveSystemSettings() {
    this.saveSettings({
      lowStockThreshold: parseInt(document.getElementById('setting-low-stock').value) || 10,
      autoLockMinutes: parseInt(document.getElementById('setting-auto-lock').value) || 15
    });
  },

  exportData() {
    const data = Store.exportAll();
    Utils.downloadJSON('pos_backup_' + Utils.formatDate(new Date(), 'iso') + '.json', data);
    Utils.showToast('Data exported', 'success');
  },

  importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          Store.importAll(data);
          Utils.showToast('Data imported successfully', 'success');
          setTimeout(() => location.reload(), 1000);
        } catch { Utils.showToast('Invalid file format', 'error'); }
      };
      reader.readAsText(file);
    };
    input.click();
  },

  async resetData() {
    if (await Utils.confirm('This will delete ALL data and reset to demo data. Continue?')) {
      localStorage.clear();
      Utils.showToast('Data reset. Reloading...', 'info');
      setTimeout(() => location.reload(), 1000);
    }
  }
};
