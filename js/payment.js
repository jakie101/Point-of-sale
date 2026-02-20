// ============================================
// Payment Processing & Receipt Generation
// ============================================

const Payment = {
  currentMethod: 'cash',

  openPaymentModal() {
    if (Cart.items.length === 0) { Utils.showToast('Cart is empty', 'warning'); return; }
    const modal = document.getElementById('payment-modal');
    const totalEl = document.getElementById('payment-total');
    totalEl.textContent = Utils.formatCurrency(Cart.getTotal());
    this.currentMethod = 'cash';
    this.renderPaymentTabs();
    this.renderCashPayment();
    modal.classList.add('active');
  },

  renderPaymentTabs() {
    document.querySelectorAll('#payment-tabs .tab').forEach(t => {
      t.classList.toggle('active', t.dataset.method === this.currentMethod);
    });
    this.renderPaymentBody();
  },

  switchMethod(method) {
    this.currentMethod = method;
    this.renderPaymentTabs();
  },

  renderPaymentBody() {
    const body = document.getElementById('payment-body');
    const total = Cart.getTotal();
    if (this.currentMethod === 'cash') this.renderCashPayment();
    else if (this.currentMethod === 'card') this.renderCardPayment();
    else if (this.currentMethod === 'mobile') this.renderMobilePayment();
  },

  renderCashPayment() {
    const total = Cart.getTotal();
    const body = document.getElementById('payment-body');
    const denoms = [50, 100, 200, 500, 1000, 5000];
    body.innerHTML = `
      <div class="form-group mb-lg">
        <label class="form-label">Amount Tendered</label>
        <input type="number" id="cash-tendered" class="form-input form-input-lg" value="${total}" min="${total}" style="font-size:var(--font-size-xl);font-weight:700;text-align:center">
      </div>
      <div class="flex flex-wrap gap-sm mb-lg">
        ${denoms.map(d => `<button class="btn btn-secondary btn-sm" onclick="document.getElementById('cash-tendered').value=${d};Payment.updateChange()">${Utils.formatCurrency(d)}</button>`).join('')}
        <button class="btn btn-primary btn-sm" onclick="document.getElementById('cash-tendered').value=${total};Payment.updateChange()">Exact</button>
      </div>
      <div class="card" style="text-align:center;padding:var(--space-lg)">
        <div class="text-secondary text-sm mb-xs">Change Due</div>
        <div id="change-amount" style="font-size:var(--font-size-3xl);font-weight:800;color:var(--success)">
          ${Utils.formatCurrency(0)}
        </div>
      </div>
    `;
    document.getElementById('cash-tendered').addEventListener('input', () => this.updateChange());
    this.updateChange();
  },

  updateChange() {
    const tendered = parseFloat(document.getElementById('cash-tendered').value) || 0;
    const total = Cart.getTotal();
    const change = Math.max(0, tendered - total);
    document.getElementById('change-amount').textContent = Utils.formatCurrency(change);
    document.getElementById('change-amount').style.color = tendered >= total ? 'var(--success)' : 'var(--danger)';
  },

  renderCardPayment() {
    const body = document.getElementById('payment-body');
    body.innerHTML = `
      <div class="form-group mb-base">
        <label class="form-label">Card Number</label>
        <input type="text" class="form-input" placeholder="**** **** **** ****" maxlength="19">
      </div>
      <div class="flex gap-md mb-lg">
        <div class="form-group flex-1">
          <label class="form-label">Expiry</label>
          <input type="text" class="form-input" placeholder="MM/YY" maxlength="5">
        </div>
        <div class="form-group flex-1">
          <label class="form-label">CVV</label>
          <input type="password" class="form-input" placeholder="***" maxlength="3">
        </div>
      </div>
      <div class="card" style="text-align:center;padding:var(--space-lg)">
        <div class="text-sm text-secondary mb-xs">Amount to Charge</div>
        <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--primary)">${Utils.formatCurrency(Cart.getTotal())}</div>
      </div>
    `;
  },

  renderMobilePayment() {
    const body = document.getElementById('payment-body');
    body.innerHTML = `
      <div class="form-group mb-base">
        <label class="form-label">Phone Number</label>
        <input type="tel" id="mobile-phone" class="form-input form-input-lg" placeholder="+254 7XX XXX XXX" style="text-align:center">
      </div>
      <div class="card" style="text-align:center;padding:var(--space-lg)">
        <div style="font-size:2.5rem;margin-bottom:var(--space-sm)">📱</div>
        <div class="text-sm text-secondary mb-xs">M-PESA Payment</div>
        <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--accent)">${Utils.formatCurrency(Cart.getTotal())}</div>
        <div class="text-xs text-tertiary" style="margin-top:var(--space-sm)">STK push will be sent to customer</div>
      </div>
    `;
  },

  processPayment() {
    const total = Cart.getTotal();
    let amountPaid = total;

    if (this.currentMethod === 'cash') {
      amountPaid = parseFloat(document.getElementById('cash-tendered').value) || 0;
      if (amountPaid < total) { Utils.showToast('Insufficient amount', 'error'); return; }
    }

    // Create transaction
    const txn = {
      txnId: Utils.generateTxnId(),
      items: Cart.items.map(i => ({...i})),
      subtotal: Cart.getSubtotal(),
      discount: Cart.getDiscountAmount(),
      tax: Cart.getTax(),
      total,
      paymentMethod: this.currentMethod,
      amountPaid,
      change: Math.max(0, amountPaid - total),
      customerId: Cart.customerId,
      customerName: Cart.customerName || 'Walk-in Customer',
      cashierId: Auth.currentUser ? Auth.currentUser.name : 'Unknown',
      status: 'completed'
    };

    Store.create('transactions', txn);

    // Update stock
    Cart.items.forEach(item => {
      const product = Store.getById('products', item.productId);
      if (product) {
        Store.update('products', item.productId, { stock: Math.max(0, product.stock - item.quantity) });
      }
    });

    // Update customer loyalty
    if (Cart.customerId) {
      const customer = Store.getById('customers', Cart.customerId);
      if (customer) {
        const settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
        const pointsPerAmount = settings.loyaltyPointsPerAmount || 100;
        const pointsEarned = Math.floor(total / pointsPerAmount) * (settings.loyaltyPointsEarned || 1);
        const newPoints = (customer.loyaltyPoints || 0) + pointsEarned;
        let tier = 'bronze';
        if (newPoints >= 2000) tier = 'platinum';
        else if (newPoints >= 1000) tier = 'gold';
        else if (newPoints >= 500) tier = 'silver';
        Store.update('customers', Cart.customerId, {
          loyaltyPoints: newPoints,
          tier,
          totalSpent: (customer.totalSpent || 0) + total,
          visits: (customer.visits || 0) + 1
        });
      }
    }

    // Close payment modal
    document.getElementById('payment-modal').classList.remove('active');

    // Show receipt
    this.showReceipt(txn);

    // Clear cart
    Cart.clear();
    POS.renderProducts();

    Utils.showToast('Payment processed successfully!', 'success');
  },

  showReceipt(txn) {
    const settings = JSON.parse(localStorage.getItem('pos_settings') || '{}');
    const modal = document.getElementById('receipt-modal');
    const content = document.getElementById('receipt-content');

    content.innerHTML = `
      <div style="text-align:center;padding:20px;font-family:'Courier New',monospace;font-size:12px;line-height:1.6;max-width:300px;margin:0 auto;background:white;color:#000;border-radius:8px">
        <div style="font-size:16px;font-weight:bold;margin-bottom:4px">${settings.storeName || 'QuickMart POS'}</div>
        <div style="font-size:10px;color:#666">${settings.storeAddress || ''}</div>
        <div style="font-size:10px;color:#666;margin-bottom:8px">${settings.storePhone || ''}</div>
        <div style="border-top:1px dashed #999;margin:8px 0"></div>
        <div style="font-size:10px;color:#666">${settings.receiptHeader || ''}</div>
        <div style="border-top:1px dashed #999;margin:8px 0"></div>
        <div style="text-align:left">
          <div style="display:flex;justify-content:space-between;font-size:10px;color:#666;margin-bottom:4px">
            <span>Receipt: ${txn.txnId}</span>
            <span>${Utils.formatDate(txn.createdAt || new Date(), 'short')}</span>
          </div>
          <div style="font-size:10px;color:#666;margin-bottom:8px">Cashier: ${txn.cashierId} | Customer: ${txn.customerName}</div>
          <div style="border-top:1px dashed #999;margin:8px 0"></div>
          ${txn.items.map(i => `
            <div style="display:flex;justify-content:space-between;margin-bottom:2px">
              <span>${i.name}</span>
              <span>${Utils.formatCurrency(i.total)}</span>
            </div>
            <div style="font-size:10px;color:#666;margin-bottom:4px">${i.quantity} x ${Utils.formatCurrency(i.price)}</div>
          `).join('')}
          <div style="border-top:1px dashed #999;margin:8px 0"></div>
          <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>${Utils.formatCurrency(txn.subtotal)}</span></div>
          ${txn.discount > 0 ? `<div style="display:flex;justify-content:space-between;color:green"><span>Discount</span><span>-${Utils.formatCurrency(txn.discount)}</span></div>` : ''}
          <div style="display:flex;justify-content:space-between"><span>Tax (VAT)</span><span>${Utils.formatCurrency(txn.tax)}</span></div>
          <div style="border-top:1px dashed #999;margin:8px 0"></div>
          <div style="display:flex;justify-content:space-between;font-size:16px;font-weight:bold">
            <span>TOTAL</span><span>${Utils.formatCurrency(txn.total)}</span>
          </div>
          <div style="border-top:1px dashed #999;margin:8px 0"></div>
          <div style="display:flex;justify-content:space-between"><span>Paid (${txn.paymentMethod})</span><span>${Utils.formatCurrency(txn.amountPaid)}</span></div>
          ${txn.change > 0 ? `<div style="display:flex;justify-content:space-between;font-weight:bold"><span>Change</span><span>${Utils.formatCurrency(txn.change)}</span></div>` : ''}
        </div>
        <div style="border-top:1px dashed #999;margin:8px 0"></div>
        <div style="font-size:10px;color:#666">${settings.receiptFooter || ''}</div>
        <div style="font-size:10px;color:#666;margin-top:4px">${Utils.formatDate(txn.createdAt || new Date(), 'full')}</div>
      </div>
    `;
    modal.classList.add('active');
  },

  printReceipt() {
    window.print();
  }
};
