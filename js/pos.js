// ============================================
// POS Terminal Logic
// ============================================

const POS = {
  currentCategory: 'all',
  searchQuery: '',

  init() {
    this.renderCategories();
    this.renderProducts();
    this.updateHeldBadge();
    Cart.render();

    // Search
    const searchInput = document.getElementById('pos-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce((e) => {
        this.searchQuery = e.target.value.toLowerCase();
        this.renderProducts();
      }, 200));
    }

    // Barcode
    const barcodeInput = document.getElementById('pos-barcode');
    if (barcodeInput) {
      barcodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          const sku = e.target.value.trim().toUpperCase();
          const product = Store.filter('products', p => p.sku === sku)[0];
          if (product) {
            Cart.addItem(product);
            e.target.value = '';
          } else {
            Utils.showToast('Product not found: ' + sku, 'error');
          }
        }
      });
    }

    // Discount
    const discountInput = document.getElementById('discount-input');
    const discountType = document.getElementById('discount-type');
    if (discountInput) {
      discountInput.addEventListener('input', () => {
        Cart.setDiscount(discountInput.value, discountType.value);
      });
    }
    if (discountType) {
      discountType.addEventListener('change', () => {
        Cart.setDiscount(discountInput.value, discountType.value);
      });
    }
  },

  renderCategories() {
    const container = document.getElementById('pos-categories');
    if (!container) return;
    const categories = Store.getAll('categories');
    container.innerHTML =
      `<button class="chip active" data-cat="all" onclick="POS.filterCategory('all')">🏪 All</button>` +
      categories.map(c =>
        `<button class="chip" data-cat="${c.id}" onclick="POS.filterCategory('${c.id}')">${c.icon} ${c.name}</button>`
      ).join('');
  },

  filterCategory(catId) {
    this.currentCategory = catId;
    document.querySelectorAll('#pos-categories .chip').forEach(c => {
      c.classList.toggle('active', c.dataset.cat === catId);
    });
    this.renderProducts();
  },

  renderProducts() {
    const container = document.getElementById('pos-product-grid');
    if (!container) return;
    let products = Store.getAll('products');

    if (this.currentCategory !== 'all') {
      products = products.filter(p => p.category === this.currentCategory);
    }
    if (this.searchQuery) {
      products = products.filter(p =>
        p.name.toLowerCase().includes(this.searchQuery) ||
        p.sku.toLowerCase().includes(this.searchQuery)
      );
    }

    if (products.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg></div><div class="empty-state-title">No products found</div><div class="empty-state-text">Try a different search or category</div></div>';
      return;
    }

    container.innerHTML = products.map(p => {
      const stockClass = p.stock <= 0 ? 'out' : p.stock <= 10 ? 'low' : '';
      const stockText = p.stock <= 0 ? 'Out of stock' : p.stock <= 10 ? `Only ${p.stock} left` : `${p.stock} in stock`;
      return `
        <div class="product-card ${p.stock <= 0 ? 'out-of-stock' : ''}" onclick="Cart.addItem(Store.getById('products','${p.id}'))">
          <div class="product-card-image">${p.emoji || '📦'}</div>
          <div class="product-card-name">${p.name}</div>
          <div class="product-card-price">${Utils.formatCurrency(p.price)}</div>
          <div class="product-card-stock ${stockClass}">${stockText}</div>
          <div class="product-add-badge">+</div>
        </div>
      `;
    }).join('');
  },

  updateHeldBadge() {
    const held = Store.getAll('held_carts');
    const badge = document.getElementById('held-count');
    if (badge) {
      badge.textContent = held.length;
      badge.style.display = held.length > 0 ? 'flex' : 'none';
    }
  },

  showHeldOrders() {
    const held = Store.getAll('held_carts');
    if (held.length === 0) { Utils.showToast('No held orders', 'info'); return; }

    const modal = document.getElementById('held-orders-modal');
    const list = document.getElementById('held-orders-list');
    list.innerHTML = held.map(h => {
      const itemCount = h.items.reduce((s, i) => s + i.quantity, 0);
      const total = h.items.reduce((s, i) => s + i.total, 0);
      return `
        <div class="card card-hover" style="padding:var(--space-base);margin-bottom:var(--space-sm);cursor:pointer" onclick="Cart.recallCart('${h.id}');document.getElementById('held-orders-modal').classList.remove('active')">
          <div class="flex items-center justify-between">
            <div>
              <div class="font-semibold">${h.customerName || 'Walk-in'}</div>
              <div class="text-xs text-secondary">${itemCount} items · ${Utils.formatCurrency(total)}</div>
              <div class="text-xs text-tertiary">${Utils.timeAgo(h.heldAt)}</div>
            </div>
            <div class="badge badge-primary">Recall</div>
          </div>
        </div>
      `;
    }).join('');
    modal.classList.add('active');
  }
};
