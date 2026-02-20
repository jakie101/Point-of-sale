// ============================================
// Data Store - localStorage CRUD wrapper
// ============================================

class DataStore {
  constructor() {
    this.prefix = 'pos_';
  }

  _key(collection) { return this.prefix + collection; }

  getAll(collection) {
    try {
      return JSON.parse(localStorage.getItem(this._key(collection))) || [];
    } catch { return []; }
  }

  getById(collection, id) {
    return this.getAll(collection).find(item => item.id === id) || null;
  }

  create(collection, item) {
    const items = this.getAll(collection);
    item.id = item.id || Utils.generateId();
    item.createdAt = item.createdAt || new Date().toISOString();
    item.updatedAt = new Date().toISOString();
    items.push(item);
    localStorage.setItem(this._key(collection), JSON.stringify(items));
    return item;
  }

  update(collection, id, updates) {
    const items = this.getAll(collection);
    const idx = items.findIndex(item => item.id === id);
    if (idx === -1) return null;
    items[idx] = { ...items[idx], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem(this._key(collection), JSON.stringify(items));
    return items[idx];
  }

  delete(collection, id) {
    const items = this.getAll(collection).filter(item => item.id !== id);
    localStorage.setItem(this._key(collection), JSON.stringify(items));
  }

  deleteAll(collection) {
    localStorage.setItem(this._key(collection), JSON.stringify([]));
  }

  filter(collection, predicate) {
    return this.getAll(collection).filter(predicate);
  }

  count(collection, predicate) {
    if (!predicate) return this.getAll(collection).length;
    return this.filter(collection, predicate).length;
  }

  sum(collection, field, predicate) {
    const items = predicate ? this.filter(collection, predicate) : this.getAll(collection);
    return items.reduce((sum, item) => sum + (parseFloat(item[field]) || 0), 0);
  }

  getSettings(key, defaultValue) {
    try {
      const settings = JSON.parse(localStorage.getItem(this._key('settings'))) || {};
      return settings[key] !== undefined ? settings[key] : defaultValue;
    } catch { return defaultValue; }
  }

  setSettings(key, value) {
    try {
      const settings = JSON.parse(localStorage.getItem(this._key('settings'))) || {};
      settings[key] = value;
      localStorage.setItem(this._key('settings'), JSON.stringify(settings));
    } catch (e) { console.error('Settings save error:', e); }
  }

  exportAll() {
    const data = {};
    const collections = ['products', 'categories', 'customers', 'transactions', 'users', 'held_carts', 'settings'];
    collections.forEach(c => {
      const raw = localStorage.getItem(this._key(c));
      data[c] = raw ? JSON.parse(raw) : (c === 'settings' ? {} : []);
    });
    return data;
  }

  importAll(data) {
    Object.keys(data).forEach(c => {
      localStorage.setItem(this._key(c), JSON.stringify(data[c]));
    });
  }

  isSeeded() {
    return localStorage.getItem(this._key('seeded')) === 'true';
  }

  markSeeded() {
    localStorage.setItem(this._key('seeded'), 'true');
  }
}

const Store = new DataStore();
