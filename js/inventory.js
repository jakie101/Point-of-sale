// ============================================
// Inventory Management
// ============================================

const Inventory = {
  currentFilter: 'all',
  searchQuery: '',
  sortField: 'name',
  sortDir: 'asc',

  init() {
    this.renderStats();
    this.renderTable();
    this.renderCategoryFilter();
  },

  renderStats() {
    const products = Store.getAll('products');
    const threshold = Store.getSettings('lowStockThreshold', 10);
    const totalProducts = products.length;
    const totalValue = products.reduce((s, p) => s + (p.price * p.stock), 0);
    const lowStock = products.filter(p => p.stock > 0 && p.stock <= threshold).length;
    const outOfStock = products.filter(p => p.stock <= 0).length;
    const el = id => document.getElementById(id);
    const s1 = el('inv-stat-total'); if (s1) s1.textContent = totalProducts;
    const s2 = el('inv-stat-value'); if (s2) s2.textContent = Utils.formatCurrency(totalValue);
    const s3 = el('inv-stat-low'); if (s3) s3.textContent = lowStock;
    const s4 = el('inv-stat-out'); if (s4) s4.textContent = outOfStock;
  },

  renderCategoryFilter() {
    const select = document.getElementById('inv-category-filter');
    if (!select) return;
    const categories = Store.getAll('categories');
    select.innerHTML = '<option value="all">All Categories</option>' + categories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
    select.addEventListener('change', (e) => { this.currentFilter = e.target.value; this.renderTable(); });

    const search = document.getElementById('inv-search');
    if (search) search.addEventListener('input', Utils.debounce((e) => { this.searchQuery = e.target.value.toLowerCase(); this.renderTable(); }, 200));
  },

  renderTable() {
    const tbody = document.getElementById('inventory-tbody');
    if (!tbody) return;
    let products = Store.getAll('products');
    const categories = Store.getAll('categories');
    const catMap = {};
    categories.forEach(c => catMap[c.id] = c);
    const threshold = Store.getSettings('lowStockThreshold', 10);

    if (this.currentFilter !== 'all') products = products.filter(p => p.category === this.currentFilter);
    if (this.searchQuery) products = products.filter(p => p.name.toLowerCase().includes(this.searchQuery) || p.sku.toLowerCase().includes(this.searchQuery));

    products.sort((a, b) => {
      let va = a[this.sortField], vb = b[this.sortField];
      if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
      return this.sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });

    tbody.innerHTML = products.map(p => {
      const cat = catMap[p.category];
      const stockClass = p.stock <= 0 ? 'out-of-stock' : p.stock <= threshold ? 'low-stock' : 'in-stock';
      const stockLabel = p.stock <= 0 ? 'Out of Stock' : p.stock <= threshold ? 'Low Stock' : 'In Stock';
      const margin = p.price > 0 ? Math.round(((p.price - (p.cost || 0)) / p.price) * 100) : 0;
      return `<tr>
        <td><div class="product-cell"><div class="product-thumb">${p.emoji || '📦'}</div><div class="product-details"><div class="name">${p.name}</div><div class="sku">${p.sku}</div></div></div></td>
        <td>${cat ? `<span class="badge badge-primary">${cat.icon} ${cat.name}</span>` : '-'}</td>
        <td>${Utils.formatCurrency(p.price)}</td>
        <td>${Utils.formatCurrency(p.cost || 0)}</td>
        <td><span class="badge badge-${margin >= 40 ? 'success' : margin >= 20 ? 'warning' : 'danger'}">${margin}%</span></td>
        <td><div class="stock-indicator"><div class="stock-dot ${stockClass}"></div><span>${p.stock}</span></div></td>
        <td><span class="badge badge-${stockClass === 'in-stock' ? 'success' : stockClass === 'low-stock' ? 'warning' : 'danger'}">${stockLabel}</span></td>
        <td><div class="table-actions"><button class="btn btn-ghost btn-sm" onclick="Inventory.editProduct('${p.id}')">Edit</button><button class="btn btn-ghost btn-sm text-danger" onclick="Inventory.deleteProduct('${p.id}')">Delete</button></div></td>
      </tr>`;
    }).join('');
  },

  sortBy(field) {
    if (this.sortField === field) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    else { this.sortField = field; this.sortDir = 'asc'; }
    this.renderTable();
  },

  showAddProduct() {
    document.getElementById('product-modal-title').textContent = 'Add Product';
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';
    const catSelect = document.getElementById('product-category');
    catSelect.innerHTML = Store.getAll('categories').map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('');
    document.getElementById('product-modal').classList.add('active');
  },

  editProduct(id) {
    const p = Store.getById('products', id);
    if (!p) return;
    document.getElementById('product-modal-title').textContent = 'Edit Product';
    document.getElementById('product-id').value = p.id;
    document.getElementById('product-name').value = p.name;
    document.getElementById('product-sku').value = p.sku;
    document.getElementById('product-price').value = p.price;
    document.getElementById('product-cost').value = p.cost || 0;
    document.getElementById('product-stock').value = p.stock;
    document.getElementById('product-emoji').value = p.emoji || '';
    const catSelect = document.getElementById('product-category');
    catSelect.innerHTML = Store.getAll('categories').map(c => `<option value="${c.id}" ${c.id === p.category ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('');
    document.getElementById('product-modal').classList.add('active');
  },

  saveProduct() {
    const id = document.getElementById('product-id').value;
    const data = {
      name: document.getElementById('product-name').value.trim(),
      sku: document.getElementById('product-sku').value.trim().toUpperCase(),
      price: parseFloat(document.getElementById('product-price').value) || 0,
      cost: parseFloat(document.getElementById('product-cost').value) || 0,
      stock: parseInt(document.getElementById('product-stock').value) || 0,
      category: document.getElementById('product-category').value,
      emoji: document.getElementById('product-emoji').value || '📦'
    };
    if (!data.name || !data.sku) { Utils.showToast('Name and SKU are required', 'error'); return; }
    if (id) { Store.update('products', id, data); Utils.showToast('Product updated', 'success'); }
    else { Store.create('products', data); Utils.showToast('Product added', 'success'); }
    document.getElementById('product-modal').classList.remove('active');
    this.renderStats();
    this.renderTable();
  },

  async deleteProduct(id) {
    if (await Utils.confirm('Are you sure you want to delete this product?')) {
      Store.delete('products', id);
      Utils.showToast('Product deleted', 'success');
      this.renderStats();
      this.renderTable();
    }
  },

  exportCSV() {
    const products = Store.getAll('products');
    const categories = Store.getAll('categories');
    const catMap = {};
    categories.forEach(c => catMap[c.id] = c.name);
    const headers = ['Name', 'SKU', 'Category', 'Price', 'Cost', 'Stock', 'Status'];
    const rows = products.map(p => [p.name, p.sku, catMap[p.category] || '', p.price, p.cost || 0, p.stock, p.stock <= 0 ? 'Out of Stock' : p.stock <= 10 ? 'Low Stock' : 'In Stock']);
    Utils.downloadCSV('inventory_export.csv', headers, rows);
    Utils.showToast('Inventory exported', 'success');
  }
};
