// ============================================
// Reports & Analytics
// ============================================

const Reports = {
  currentReport: 'sales',
  dateFrom: '',
  dateTo: '',

  init() {
    const { start } = Utils.getLastNDays(30);
    this.dateFrom = Utils.formatDate(start, 'iso');
    this.dateTo = Utils.formatDate(new Date(), 'iso');
    const fromEl = document.getElementById('report-date-from');
    const toEl = document.getElementById('report-date-to');
    if (fromEl) fromEl.value = this.dateFrom;
    if (toEl) toEl.value = this.dateTo;
    this.render();
  },

  switchReport(type) {
    this.currentReport = type;
    document.querySelectorAll('.report-type-tabs .tab').forEach(t => t.classList.toggle('active', t.dataset.report === type));
    this.render();
  },

  updateDateRange() {
    this.dateFrom = document.getElementById('report-date-from').value;
    this.dateTo = document.getElementById('report-date-to').value;
    this.render();
  },

  getFilteredTransactions() {
    const from = new Date(this.dateFrom); from.setHours(0,0,0,0);
    const to = new Date(this.dateTo); to.setHours(23,59,59,999);
    return Store.filter('transactions', t => { const d = new Date(t.createdAt); return d >= from && d <= to && t.status === 'completed'; });
  },

  render() {
    const txns = this.getFilteredTransactions();
    if (this.currentReport === 'sales') this.renderSalesReport(txns);
    else if (this.currentReport === 'products') this.renderProductsReport(txns);
    else if (this.currentReport === 'employees') this.renderEmployeesReport(txns);
    else if (this.currentReport === 'tax') this.renderTaxReport(txns);
  },

  renderSalesReport(txns) {
    const totalSales = txns.reduce((s, t) => s + t.total, 0);
    const totalCost = txns.reduce((s, t) => s + t.items.reduce((c, i) => c + (i.cost || 0) * i.quantity, 0), 0);
    const totalDiscount = txns.reduce((s, t) => s + (t.discount || 0), 0);
    const profit = totalSales - totalCost;

    this.renderSummaryCards([
      { label: 'Total Revenue', value: Utils.formatCurrency(totalSales), icon: 'blue' },
      { label: 'Total Profit', value: Utils.formatCurrency(profit), icon: 'green' },
      { label: 'Transactions', value: txns.length, icon: 'teal' },
      { label: 'Discounts Given', value: Utils.formatCurrency(totalDiscount), icon: 'orange' }
    ]);

    const tbody = document.getElementById('report-tbody');
    if (!tbody) return;
    const sorted = [...txns].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    tbody.innerHTML = sorted.map(t => `<tr>
      <td><span class="font-mono text-sm">${t.txnId}</span></td>
      <td>${Utils.formatDate(t.createdAt, 'full')}</td>
      <td>${t.customerName || 'Walk-in'}</td>
      <td>${t.items.length} items</td>
      <td><span class="badge badge-${t.paymentMethod === 'cash' ? 'success' : t.paymentMethod === 'card' ? 'primary' : 'accent'}">${t.paymentMethod}</span></td>
      <td class="text-right font-semibold">${Utils.formatCurrency(t.total)}</td>
    </tr>`).join('');
    this.updateReportHeaders(['Transaction', 'Date', 'Customer', 'Items', 'Payment', 'Total']);
  },

  renderProductsReport(txns) {
    const productMap = {};
    txns.forEach(t => t.items.forEach(i => {
      if (!productMap[i.name]) productMap[i.name] = { name: i.name, qty: 0, revenue: 0, cost: 0 };
      productMap[i.name].qty += i.quantity;
      productMap[i.name].revenue += i.total;
      productMap[i.name].cost += (i.cost || 0) * i.quantity;
    }));
    const products = Object.values(productMap).sort((a, b) => b.revenue - a.revenue);
    const totalQty = products.reduce((s, p) => s + p.qty, 0);
    const totalRev = products.reduce((s, p) => s + p.revenue, 0);

    this.renderSummaryCards([
      { label: 'Unique Products Sold', value: products.length, icon: 'blue' },
      { label: 'Total Units Sold', value: totalQty, icon: 'green' },
      { label: 'Total Revenue', value: Utils.formatCurrency(totalRev), icon: 'teal' },
      { label: 'Avg Revenue/Product', value: Utils.formatCurrency(products.length > 0 ? totalRev / products.length : 0), icon: 'orange' }
    ]);

    const tbody = document.getElementById('report-tbody');
    tbody.innerHTML = products.map((p, i) => {
      const profit = p.revenue - p.cost;
      const margin = p.revenue > 0 ? Math.round((profit / p.revenue) * 100) : 0;
      return `<tr><td>${i + 1}</td><td class="font-medium">${p.name}</td><td>${p.qty}</td><td>${Utils.formatCurrency(p.revenue)}</td><td>${Utils.formatCurrency(profit)}</td><td><span class="badge badge-${margin >= 30 ? 'success' : 'warning'}">${margin}%</span></td></tr>`;
    }).join('');
    this.updateReportHeaders(['#', 'Product', 'Qty Sold', 'Revenue', 'Profit', 'Margin']);
  },

  renderEmployeesReport(txns) {
    const empMap = {};
    txns.forEach(t => {
      const name = t.cashierId || 'Unknown';
      if (!empMap[name]) empMap[name] = { name, txns: 0, sales: 0, items: 0 };
      empMap[name].txns++;
      empMap[name].sales += t.total;
      empMap[name].items += t.items.reduce((s, i) => s + i.quantity, 0);
    });
    const employees = Object.values(empMap).sort((a, b) => b.sales - a.sales);

    this.renderSummaryCards([
      { label: 'Active Employees', value: employees.length, icon: 'blue' },
      { label: 'Total Sales', value: Utils.formatCurrency(employees.reduce((s, e) => s + e.sales, 0)), icon: 'green' },
      { label: 'Avg per Employee', value: Utils.formatCurrency(employees.length > 0 ? employees.reduce((s, e) => s + e.sales, 0) / employees.length : 0), icon: 'teal' },
      { label: 'Top Performer', value: employees[0] ? employees[0].name : 'N/A', icon: 'orange' }
    ]);

    const tbody = document.getElementById('report-tbody');
    tbody.innerHTML = employees.map(e => `<tr><td class="font-medium">${e.name}</td><td>${e.txns}</td><td>${e.items}</td><td class="font-semibold">${Utils.formatCurrency(e.sales)}</td><td>${Utils.formatCurrency(e.txns > 0 ? e.sales / e.txns : 0)}</td></tr>`).join('');
    this.updateReportHeaders(['Employee', 'Transactions', 'Items Sold', 'Total Sales', 'Avg Order']);
  },

  renderTaxReport(txns) {
    const totalTax = txns.reduce((s, t) => s + (t.tax || 0), 0);
    const totalSales = txns.reduce((s, t) => s + t.total, 0);
    const totalSubtotal = txns.reduce((s, t) => s + t.subtotal, 0);

    this.renderSummaryCards([
      { label: 'Tax Collected', value: Utils.formatCurrency(totalTax), icon: 'blue' },
      { label: 'Taxable Sales', value: Utils.formatCurrency(totalSubtotal), icon: 'green' },
      { label: 'Net Sales', value: Utils.formatCurrency(totalSales - totalTax), icon: 'teal' },
      { label: 'Effective Rate', value: (totalSubtotal > 0 ? (totalTax / totalSubtotal * 100).toFixed(1) : 0) + '%', icon: 'orange' }
    ]);

    // Group by day
    const dayMap = {};
    txns.forEach(t => {
      const day = Utils.formatDate(t.createdAt, 'short');
      if (!dayMap[day]) dayMap[day] = { date: day, sales: 0, tax: 0, txns: 0 };
      dayMap[day].sales += t.total;
      dayMap[day].tax += t.tax || 0;
      dayMap[day].txns++;
    });
    const days = Object.values(dayMap).reverse();
    const tbody = document.getElementById('report-tbody');
    tbody.innerHTML = days.map(d => `<tr><td class="font-medium">${d.date}</td><td>${d.txns}</td><td>${Utils.formatCurrency(d.sales)}</td><td class="font-semibold">${Utils.formatCurrency(d.tax)}</td></tr>`).join('');
    this.updateReportHeaders(['Date', 'Transactions', 'Sales', 'Tax Collected']);
  },

  renderSummaryCards(cards) {
    const container = document.getElementById('report-summary');
    if (!container) return;
    container.innerHTML = cards.map(c => `<div class="stat-card"><div class="stat-label">${c.label}</div><div class="stat-value">${c.value}</div></div>`).join('');
  },

  updateReportHeaders(headers) {
    const thead = document.getElementById('report-thead');
    if (!thead) return;
    thead.innerHTML = '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';
  },

  exportCSV() {
    const txns = this.getFilteredTransactions();
    const headers = ['Transaction ID', 'Date', 'Customer', 'Payment', 'Subtotal', 'Discount', 'Tax', 'Total'];
    const rows = txns.map(t => [t.txnId, Utils.formatDate(t.createdAt, 'full'), t.customerName, t.paymentMethod, t.subtotal, t.discount, t.tax, t.total]);
    Utils.downloadCSV(`report_${this.currentReport}_${this.dateFrom}_${this.dateTo}.csv`, headers, rows);
    Utils.showToast('Report exported', 'success');
  }
};
