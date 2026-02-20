// ============================================
// Utility Functions
// ============================================

const Utils = {
  // Generate unique ID
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  },

  // Generate transaction number
  generateTxnId() {
    const n = Math.floor(Math.random() * 100000);
    return "TXN-" + String(n).padStart(5, "0");
  },

  // Format currency
  formatCurrency(amount, symbol = "KSh") {
    const num = parseFloat(amount) || 0;
    return symbol + " " + num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  },

  // Format date
  formatDate(date, format = "short") {
    const d = new Date(date);
    if (format === "short") {
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
    if (format === "time") {
      return d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    if (format === "full") {
      return (
        d.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          year: "numeric",
        }) +
        " " +
        d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      );
    }
    if (format === "iso") {
      return d.toISOString().split("T")[0];
    }
    return d.toLocaleDateString();
  },

  // Format relative time
  timeAgo(date) {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return minutes + "m ago";
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return hours + "h ago";
    const days = Math.floor(hours / 24);
    if (days < 7) return days + "d ago";
    return Utils.formatDate(date, "short");
  },

  // Debounce
  debounce(fn, delay = 300) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  // Validate email
  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  // Validate phone
  isValidPhone(phone) {
    return /^[\d\s\-+()]{7,15}$/.test(phone);
  },

  // Generate CSV from data
  generateCSV(headers, rows) {
    const csvHeaders = headers.join(",");
    const csvRows = rows.map((row) =>
      row
        .map((cell) => {
          const str = String(cell ?? "");
          return str.includes(",") || str.includes('"')
            ? '"' + str.replace(/"/g, '""') + '"'
            : str;
        })
        .join(","),
    );
    return csvHeaders + "\n" + csvRows.join("\n");
  },

  // Download CSV
  downloadCSV(filename, headers, rows) {
    const csv = Utils.generateCSV(headers, rows);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Download JSON
  downloadJSON(filename, data) {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Get initials
  getInitials(name) {
    return name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  },

  // Animate counter
  animateValue(element, start, end, duration = 800) {
    const range = end - start;
    const startTime = performance.now();
    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + range * eased;
      if (element.dataset.format === "currency") {
        element.textContent = Utils.formatCurrency(current);
      } else {
        element.textContent = Math.round(current).toLocaleString();
      }
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  // Toast notification
  showToast(message, type = "info", duration = 3000) {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    const icons = {
      success: '<polyline points="20 6 9 17 4 12"/>',
      error:
        '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>',
      warning:
        '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
      info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    };
    toast.innerHTML = `
      <div class="toast-icon"><svg viewBox="0 0 24 24">${icons[type] || icons.info}</svg></div>
      <span class="toast-message">${message}</span>
      <button class="toast-close" onclick="this.closest('.toast').remove()"><svg viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.classList.add("toast-exit");
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // Confirm dialog
  confirm(message) {
    return new Promise((resolve) => {
      const overlay = document.getElementById("confirm-modal");
      document.getElementById("confirm-message").textContent = message;
      overlay.classList.add("active");
      document.getElementById("confirm-yes").onclick = () => {
        overlay.classList.remove("active");
        resolve(true);
      };
      document.getElementById("confirm-no").onclick = () => {
        overlay.classList.remove("active");
        resolve(false);
      };
    });
  },

  // Get today's date range
  getToday() {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { start, end };
  },

  // Get dates for last N days
  getLastNDays(n) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - n);
    return { start, end };
  },

  // Clamp number
  clamp(num, min, max) {
    return Math.min(Math.max(num, min), max);
  },
};
