// ============================================
// Cart Management
// ============================================

const Cart = {
  items: [],
  discount: 0,
  discountType: 'fixed', // 'fixed' or 'percent'
  customerId: null,
  customerName: null,

  addItem(product, qty = 1) {
    const existing = this.items.find(i => i.productId === product.id);
    if (existing) {
      if (existing.quantity + qty > product.stock && product.stock > 0) {
        Utils.showToast(`Only ${product.stock} in stock`, 'warning');
        return;
      }
      existing.quantity += qty;
      existing.total = existing.quantity * existing.price;
    } else {
      if (product.stock <= 0) {
        Utils.showToast('Product out of stock', 'error');
        return;
      }
      this.items.push({
        productId: product.id,
        name: product.name,
        price: product.price,
        cost: product.cost || 0,
        quantity: qty,
        total: product.price * qty,
        emoji: product.emoji || '📦'
      });
    }
    this.render();
    Utils.showToast(`${product.name} added`, 'success', 1500);
  },

  removeItem(productId) {
    this.items = this.items.filter(i => i.productId !== productId);
    this.render();
  },

  updateQuantity(productId, qty) {
    const item = this.items.find(i => i.productId === productId);
    if (!item) return;
    if (qty <= 0) { this.removeItem(productId); return; }
    const product = Store.getById('products', productId);
    if (product && qty > product.stock) {
      Utils.showToast(`Only ${product.stock} in stock`, 'warning');
      return;
    }
    item.quantity = qty;
    item.total = item.quantity * item.price;
    this.render();
  },

  clear() {
    this.items = [];
    this.discount = 0;
    this.discountType = 'fixed';
    this.customerId = null;
    this.customerName = null;
    this.render();
  },

  setCustomer(id, name) {
    this.customerId = id;
    this.customerName = name;
    this.render();
  },

  removeCustomer() {
    this.customerId = null;
    this.customerName = null;
    this.render();
  },

  setDiscount(value, type = 'fixed') {
    this.discount = parseFloat(value) || 0;
    this.discountType = type;
    this.render();
  },

  getSubtotal() {
    return this.items.reduce((sum, i) => sum + i.total, 0);
  },

  getDiscountAmount() {
    const subtotal = this.getSubtotal();
    if (this.discountType === 'percent') {
      return Math.round(subtotal * (this.discount / 100));
    }
    return Math.min(this.discount, subtotal);
  },

  getTax() {
    const settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
    if (!settings.taxEnabled) return 0;
    const rate = (settings.taxRate || 16) / 100;
    return Math.round((this.getSubtotal() - this.getDiscountAmount()) * rate);
  },

  getTotal() {
    return this.getSubtotal() - this.getDiscountAmount() + this.getTax();
  },

  getItemCount() {
    return this.items.reduce((sum, i) => sum + i.quantity, 0);
  },

  holdCart() {
    if (this.items.length === 0) { Utils.showToast('Cart is empty', 'warning'); return; }
    Store.create('held_carts', {
      items: [...this.items],
      discount: this.discount,
      discountType: this.discountType,
      customerId: this.customerId,
      customerName: this.customerName,
      heldAt: new Date().toISOString()
    });
    this.clear();
    Utils.showToast('Cart held successfully', 'success');
    POS.updateHeldBadge();
  },

  recallCart(heldId) {
    const held = Store.getById('held_carts', heldId);
    if (!held) return;
    this.items = held.items;
    this.discount = held.discount || 0;
    this.discountType = held.discountType || 'fixed';
    this.customerId = held.customerId;
    this.customerName = held.customerName;
    Store.delete('held_carts', heldId);
    this.render();
    Utils.showToast('Cart recalled', 'success');
    POS.updateHeldBadge();
  },

  render() {
    const container = document.getElementById('cart-items');
    const countEl = document.getElementById('cart-count');
    const subtotalEl = document.getElementById('cart-subtotal');
    const discountEl = document.getElementById('cart-discount-amount');
    const taxEl = document.getElementById('cart-tax');
    const totalEl = document.getElementById('cart-total');
    const customerBtn = document.getElementById('cart-customer-btn');

    if (!container) return;

    countEl.textContent = this.getItemCount();

    // Customer button
    if (this.customerId) {
      customerBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> ${this.customerName}`;
      customerBtn.classList.add('has-customer');
    } else {
      customerBtn.innerHTML = `<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg> Add Customer`;
      customerBtn.classList.remove('has-customer');
    }

    if (this.items.length === 0) {
      container.innerHTML = `<div class="cart-empty"><svg viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg><p>Cart is empty</p><p class="text-xs text-tertiary" style="margin-top:4px">Add products to get started</p></div>`;
      document.querySelector('.cart-discount').style.display = 'none';
    } else {
      container.innerHTML = this.items.map(item => `
        <div class="cart-item" data-id="${item.productId}">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.emoji} ${item.name}</div>
            <div class="cart-item-meta">${Utils.formatCurrency(item.price)} each</div>
          </div>
          <div class="cart-item-qty">
            <button onclick="Cart.updateQuantity('${item.productId}', ${item.quantity - 1})">−</button>
            <span>${item.quantity}</span>
            <button onclick="Cart.updateQuantity('${item.productId}', ${item.quantity + 1})">+</button>
          </div>
          <div class="cart-item-price">${Utils.formatCurrency(item.total)}</div>
          <button class="cart-item-remove" onclick="Cart.removeItem('${item.productId}')">
            <svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      `).join('');
      document.querySelector('.cart-discount').style.display = 'block';
    }

    subtotalEl.textContent = Utils.formatCurrency(this.getSubtotal());
    discountEl.textContent = '- ' + Utils.formatCurrency(this.getDiscountAmount());
    taxEl.textContent = Utils.formatCurrency(this.getTax());
    totalEl.textContent = Utils.formatCurrency(this.getTotal());

    // Enable/disable pay button
    const payBtn = document.getElementById('btn-pay');
    if (payBtn) payBtn.disabled = this.items.length === 0;
  }
};
