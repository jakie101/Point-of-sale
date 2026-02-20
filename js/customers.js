// ============================================
// Customer Management
// ============================================

const Customers = {
  searchQuery: '',

  init() {
    this.renderGrid();
    const search = document.getElementById('cust-search');
    if (search) search.addEventListener('input', Utils.debounce(e => { this.searchQuery = e.target.value.toLowerCase(); this.renderGrid(); }, 200));
  },

  renderGrid() {
    const container = document.getElementById('customers-grid');
    if (!container) return;
    let customers = Store.getAll('customers');
    if (this.searchQuery) customers = customers.filter(c => c.name.toLowerCase().includes(this.searchQuery) || (c.phone || '').includes(this.searchQuery) || (c.email || '').toLowerCase().includes(this.searchQuery));
    customers.sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0));

    if (customers.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-title">No customers found</div></div>';
      return;
    }

    container.innerHTML = customers.map(c => `
      <div class="customer-card" onclick="Customers.viewCustomer('${c.id}')">
        <div class="customer-card-top">
          <div class="customer-avatar">${Utils.getInitials(c.name)}</div>
          <div class="customer-card-info">
            <div class="customer-card-name">${c.name}</div>
            <div class="customer-card-contact">${c.phone || ''} · ${c.email || ''}</div>
          </div>
          <span class="loyalty-badge ${c.tier || 'bronze'}">${c.tier || 'bronze'}</span>
        </div>
        <div class="customer-card-stats">
          <div class="customer-stat"><div class="customer-stat-value">${Utils.formatCurrency(c.totalSpent || 0)}</div><div class="customer-stat-label">Total Spent</div></div>
          <div class="customer-stat"><div class="customer-stat-value">${c.loyaltyPoints || 0}</div><div class="customer-stat-label">Points</div></div>
          <div class="customer-stat"><div class="customer-stat-value">${c.visits || 0}</div><div class="customer-stat-label">Visits</div></div>
        </div>
      </div>
    `).join('');
  },

  showAddCustomer() {
    document.getElementById('customer-modal-title').textContent = 'Add Customer';
    document.getElementById('customer-form').reset();
    document.getElementById('customer-id').value = '';
    document.getElementById('customer-modal').classList.add('active');
  },

  viewCustomer(id) {
    const c = Store.getById('customers', id);
    if (!c) return;
    this.editCustomer(id);
  },

  editCustomer(id) {
    const c = Store.getById('customers', id);
    if (!c) return;
    document.getElementById('customer-modal-title').textContent = 'Edit Customer';
    document.getElementById('customer-id').value = c.id;
    document.getElementById('customer-name-input').value = c.name;
    document.getElementById('customer-phone').value = c.phone || '';
    document.getElementById('customer-email').value = c.email || '';
    document.getElementById('customer-address').value = c.address || '';
    document.getElementById('customer-modal').classList.add('active');
  },

  saveCustomer() {
    const id = document.getElementById('customer-id').value;
    const data = {
      name: document.getElementById('customer-name-input').value.trim(),
      phone: document.getElementById('customer-phone').value.trim(),
      email: document.getElementById('customer-email').value.trim(),
      address: document.getElementById('customer-address').value.trim()
    };
    if (!data.name) { Utils.showToast('Name is required', 'error'); return; }
    if (id) {
      Store.update('customers', id, data);
      Utils.showToast('Customer updated', 'success');
    } else {
      data.loyaltyPoints = 0; data.tier = 'bronze'; data.totalSpent = 0; data.visits = 0; data.credit = 0;
      Store.create('customers', data);
      Utils.showToast('Customer added', 'success');
    }
    document.getElementById('customer-modal').classList.remove('active');
    this.renderGrid();
  },

  async deleteCustomer(id) {
    if (await Utils.confirm('Delete this customer?')) {
      Store.delete('customers', id);
      Utils.showToast('Customer deleted', 'success');
      document.getElementById('customer-modal').classList.remove('active');
      this.renderGrid();
    }
  },

  // Customer picker for POS cart
  showCustomerPicker() {
    const modal = document.getElementById('customer-picker-modal');
    const list = document.getElementById('customer-picker-list');
    const customers = Store.getAll('customers');
    list.innerHTML = customers.map(c => `
      <div class="card card-hover" style="padding:var(--space-md);margin-bottom:var(--space-sm);cursor:pointer" onclick="Cart.setCustomer('${c.id}','${c.name}');document.getElementById('customer-picker-modal').classList.remove('active')">
        <div class="flex items-center gap-md">
          <div class="customer-avatar" style="width:36px;height:36px;font-size:var(--font-size-sm)">${Utils.getInitials(c.name)}</div>
          <div class="flex-1"><div class="font-medium">${c.name}</div><div class="text-xs text-tertiary">${c.phone || ''} · <span class="loyalty-badge ${c.tier}">${c.tier}</span></div></div>
          <div class="text-sm font-semibold">${c.loyaltyPoints || 0} pts</div>
        </div>
      </div>
    `).join('');
    modal.classList.add('active');
  }
};
