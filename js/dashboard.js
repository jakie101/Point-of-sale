// ============================================
// Dashboard Analytics
// ============================================

const Dashboard = {
  init() {
    this.render();
  },

  render() {
    this.renderKPIs();
    this.renderRevenueChart();
    this.renderCategoryChart();
    this.renderRecentTransactions();
    this.renderLowStockAlerts();
  },

  renderKPIs() {
    const today = Utils.getToday();
    const txns = Store.filter('transactions', t => {
      const d = new Date(t.createdAt);
      return d >= today.start && d < today.end && t.status === 'completed';
    });
    const todaySales = txns.reduce((s, t) => s + t.total, 0);
    const txnCount = txns.length;
    const avgOrder = txnCount > 0 ? todaySales / txnCount : 0;

    // Top product today
    const productSales = {};
    txns.forEach(t => t.items.forEach(i => {
      productSales[i.name] = (productSales[i.name] || 0) + i.quantity;
    }));
    const topProduct = Object.entries(productSales).sort((a, b) => b[1] - a[1])[0];

    const el = (id) => document.getElementById(id);
    const animate = (elem, val) => { if (elem) Utils.animateValue(elem, 0, val); };

    const salesEl = el('kpi-sales');
    const txnEl = el('kpi-transactions');
    const avgEl = el('kpi-avg-order');
    const topEl = el('kpi-top-product');

    if (salesEl) { salesEl.dataset.format = 'currency'; animate(salesEl, todaySales); }
    if (txnEl) animate(txnEl, txnCount);
    if (avgEl) { avgEl.dataset.format = 'currency'; animate(avgEl, avgOrder); }
    if (topEl) topEl.textContent = topProduct ? topProduct[0] : 'N/A';
  },

  renderRevenueChart() {
    const canvas = document.getElementById('revenue-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height || 220;

    // Last 7 days data
    const days = [];
    const values = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const start = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      const dayTotal = Store.filter('transactions', t => {
        const td = new Date(t.createdAt);
        return td >= start && td < end && t.status === 'completed';
      }).reduce((s, t) => s + t.total, 0);
      days.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
      values.push(dayTotal);
    }

    this.drawBarChart(ctx, canvas.width, canvas.height, days, values);
  },

  drawBarChart(ctx, w, h, labels, data) {
    const padding = { top: 20, right: 20, bottom: 40, left: 60 };
    const chartW = w - padding.left - padding.right;
    const chartH = h - padding.top - padding.bottom;
    const max = Math.max(...data, 1);
    const barW = chartW / data.length * 0.6;
    const gap = chartW / data.length * 0.4;

    ctx.clearRect(0, 0, w, h);

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(w - padding.right, y);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(Utils.formatCurrency(max - (max / 4) * i), padding.left - 8, y + 4);
    }

    // Bars
    const gradient = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
    gradient.addColorStop(0, 'hsl(217, 91%, 60%)');
    gradient.addColorStop(1, 'hsl(160, 84%, 50%)');

    data.forEach((val, i) => {
      const barH = (val / max) * chartH;
      const x = padding.left + (chartW / data.length) * i + gap / 2;
      const y = padding.top + chartH - barH;

      ctx.fillStyle = gradient;
      ctx.beginPath();
      const r = 4;
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, padding.top + chartH);
      ctx.lineTo(x, padding.top + chartH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.fill();

      // Label
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.font = '11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW / 2, h - padding.bottom + 20);
    });
  },

  renderCategoryChart() {
    const canvas = document.getElementById('category-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = 200;
    canvas.height = 200;

    const categories = Store.getAll('categories');
    const txns = Store.getAll('transactions');
    const catSales = {};

    txns.forEach(t => t.items.forEach(item => {
      const prod = Store.getById('products', item.productId);
      if (prod) {
        catSales[prod.category] = (catSales[prod.category] || 0) + item.total;
      }
    }));

    const colors = ['#4FC3F7', '#FFB74D', '#FFF176', '#A1887F', '#81C784', '#E57373', '#BA68C8', '#4DD0E1'];
    const data = categories.map((c, i) => ({
      label: c.name,
      value: catSales[c.id] || 0,
      color: colors[i % colors.length]
    })).filter(d => d.value > 0).sort((a, b) => b.value - a.value);

    const total = data.reduce((s, d) => s + d.value, 0);
    if (total === 0) return;

    let startAngle = -Math.PI / 2;
    const cx = 100, cy = 100, radius = 80, innerRadius = 50;

    data.forEach(d => {
      const sliceAngle = (d.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
      ctx.arc(cx, cy, innerRadius, startAngle + sliceAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = d.color;
      ctx.fill();
      startAngle += sliceAngle;
    });

    // Legend
    const legendEl = document.getElementById('category-legend');
    if (legendEl) {
      legendEl.innerHTML = data.slice(0, 6).map(d => `
        <div class="doughnut-legend-item">
          <div class="doughnut-legend-color" style="background:${d.color}"></div>
          <span class="doughnut-legend-label">${d.label}</span>
          <span class="doughnut-legend-value">${Math.round(d.value / total * 100)}%</span>
        </div>
      `).join('');
    }
  },

  renderRecentTransactions() {
    const container = document.getElementById('recent-transactions');
    if (!container) return;
    const txns = Store.getAll('transactions').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
    container.innerHTML = txns.map(t => `
      <div class="transaction-item">
        <div class="transaction-icon completed">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="transaction-info">
          <div class="transaction-id">${t.txnId}</div>
          <div class="transaction-time">${t.customerName} · ${Utils.timeAgo(t.createdAt)}</div>
        </div>
        <div class="transaction-amount">${Utils.formatCurrency(t.total)}</div>
      </div>
    `).join('');
  },

  renderLowStockAlerts() {
    const container = document.getElementById('low-stock-alerts');
    if (!container) return;
    const threshold = Store.getSettings('lowStockThreshold', 10);
    const products = Store.filter('products', p => p.stock <= threshold).sort((a, b) => a.stock - b.stock);
    if (products.length === 0) {
      container.innerHTML = '<div class="empty-state" style="padding:var(--space-lg)"><div class="text-sm text-tertiary">All products well stocked! ✅</div></div>';
      return;
    }
    container.innerHTML = products.slice(0, 8).map(p => {
      const cat = Store.getById('categories', p.category);
      return `
        <div class="alert-item">
          <div class="alert-item-stock ${p.stock <= 3 ? 'critical' : 'warning'}">${p.stock}</div>
          <div class="alert-item-info">
            <div class="alert-item-name">${p.emoji || '📦'} ${p.name}</div>
            <div class="alert-item-category">${cat ? cat.name : 'Uncategorized'}</div>
          </div>
        </div>
      `;
    }).join('');
  }
};
