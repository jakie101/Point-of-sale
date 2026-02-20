// ============================================
// Seed Data - Demo data for the POS system
// ============================================

function seedDatabase() {
  if (Store.isSeeded()) return;

  // ── Categories ──
  const categories = [
    { id: 'cat-1', name: 'Beverages', icon: '🥤', color: '#4FC3F7' },
    { id: 'cat-2', name: 'Snacks', icon: '🍿', color: '#FFB74D' },
    { id: 'cat-3', name: 'Dairy', icon: '🧀', color: '#FFF176' },
    { id: 'cat-4', name: 'Bakery', icon: '🍞', color: '#A1887F' },
    { id: 'cat-5', name: 'Fruits & Veg', icon: '🥬', color: '#81C784' },
    { id: 'cat-6', name: 'Meat & Fish', icon: '🥩', color: '#E57373' },
    { id: 'cat-7', name: 'Household', icon: '🧹', color: '#BA68C8' },
    { id: 'cat-8', name: 'Personal Care', icon: '🧴', color: '#4DD0E1' }
  ];
  categories.forEach(c => Store.create('categories', c));

  // ── Products ──
  const products = [
    { name:'Coca-Cola 500ml', sku:'BEV001', price:80, cost:55, category:'cat-1', stock:150, emoji:'🥤' },
    { name:'Fanta Orange 500ml', sku:'BEV002', price:80, cost:55, category:'cat-1', stock:120, emoji:'🍊' },
    { name:'Water 500ml', sku:'BEV003', price:40, cost:20, category:'cat-1', stock:200, emoji:'💧' },
    { name:'Fresh Juice 350ml', sku:'BEV004', price:150, cost:90, category:'cat-1', stock:45, emoji:'🧃' },
    { name:'Coffee Latte', sku:'BEV005', price:250, cost:120, category:'cat-1', stock:0, emoji:'☕' },
    { name:'Green Tea', sku:'BEV006', price:120, cost:60, category:'cat-1', stock:80, emoji:'🍵' },
    { name:'Energy Drink', sku:'BEV007', price:180, cost:110, category:'cat-1', stock:35, emoji:'⚡' },
    { name:'Potato Chips 100g', sku:'SNK001', price:100, cost:65, category:'cat-2', stock:90, emoji:'🥔' },
    { name:'Chocolate Bar', sku:'SNK002', price:120, cost:75, category:'cat-2', stock:60, emoji:'🍫' },
    { name:'Mixed Nuts 200g', sku:'SNK003', price:350, cost:220, category:'cat-2', stock:25, emoji:'🥜' },
    { name:'Popcorn Bag', sku:'SNK004', price:80, cost:40, category:'cat-2', stock:100, emoji:'🍿' },
    { name:'Cookies Pack', sku:'SNK005', price:150, cost:85, category:'cat-2', stock:55, emoji:'🍪' },
    { name:'Candy Bag', sku:'SNK006', price:50, cost:25, category:'cat-2', stock:150, emoji:'🍬' },
    { name:'Fresh Milk 1L', sku:'DAI001', price:130, cost:90, category:'cat-3', stock:40, emoji:'🥛' },
    { name:'Yogurt 500ml', sku:'DAI002', price:180, cost:110, category:'cat-3', stock:30, emoji:'🫙' },
    { name:'Cheese Slice', sku:'DAI003', price:250, cost:170, category:'cat-3', stock:20, emoji:'🧀' },
    { name:'Butter 250g', sku:'DAI004', price:300, cost:210, category:'cat-3', stock:15, emoji:'🧈' },
    { name:'Eggs (Tray)', sku:'DAI005', price:450, cost:350, category:'cat-3', stock:8, emoji:'🥚' },
    { name:'White Bread', sku:'BAK001', price:60, cost:35, category:'cat-4', stock:50, emoji:'🍞' },
    { name:'Brown Bread', sku:'BAK002', price:70, cost:40, category:'cat-4', stock:40, emoji:'🥖' },
    { name:'Croissant', sku:'BAK003', price:120, cost:70, category:'cat-4', stock:20, emoji:'🥐' },
    { name:'Muffin', sku:'BAK004', price:100, cost:55, category:'cat-4', stock:30, emoji:'🧁' },
    { name:'Cake Slice', sku:'BAK005', price:200, cost:120, category:'cat-4', stock:12, emoji:'🍰' },
    { name:'Donut', sku:'BAK006', price:90, cost:45, category:'cat-4', stock:25, emoji:'🍩' },
    { name:'Bananas 1kg', sku:'FRV001', price:100, cost:60, category:'cat-5', stock:60, emoji:'🍌' },
    { name:'Apples 1kg', sku:'FRV002', price:250, cost:170, category:'cat-5', stock:35, emoji:'🍎' },
    { name:'Tomatoes 1kg', sku:'FRV003', price:120, cost:70, category:'cat-5', stock:45, emoji:'🍅' },
    { name:'Onions 1kg', sku:'FRV004', price:80, cost:45, category:'cat-5', stock:70, emoji:'🧅' },
    { name:'Spinach Bunch', sku:'FRV005', price:50, cost:25, category:'cat-5', stock:3, emoji:'🥬' },
    { name:'Avocado', sku:'FRV006', price:60, cost:35, category:'cat-5', stock:40, emoji:'🥑' },
    { name:'Chicken 1kg', sku:'MET001', price:550, cost:400, category:'cat-6', stock:18, emoji:'🍗' },
    { name:'Beef Steak', sku:'MET002', price:800, cost:600, category:'cat-6', stock:10, emoji:'🥩' },
    { name:'Fish Fillet', sku:'MET003', price:650, cost:480, category:'cat-6', stock:12, emoji:'🐟' },
    { name:'Sausages 500g', sku:'MET004', price:350, cost:240, category:'cat-6', stock:22, emoji:'🌭' },
    { name:'Minced Meat 500g', sku:'MET005', price:400, cost:280, category:'cat-6', stock:15, emoji:'🍖' },
    { name:'Dish Soap', sku:'HOU001', price:150, cost:85, category:'cat-7', stock:40, emoji:'🧴' },
    { name:'Laundry Detergent', sku:'HOU002', price:450, cost:300, category:'cat-7', stock:20, emoji:'🧺' },
    { name:'Toilet Paper 4pk', sku:'HOU003', price:200, cost:120, category:'cat-7', stock:35, emoji:'🧻' },
    { name:'Trash Bags', sku:'HOU004', price:180, cost:100, category:'cat-7', stock:28, emoji:'🗑️' },
    { name:'Sponge Pack', sku:'HOU005', price:100, cost:50, category:'cat-7', stock:50, emoji:'🧽' },
    { name:'Broom', sku:'HOU006', price:350, cost:200, category:'cat-7', stock:5, emoji:'🧹' },
    { name:'Toothpaste', sku:'PER001', price:200, cost:120, category:'cat-8', stock:30, emoji:'🪥' },
    { name:'Shampoo 250ml', sku:'PER002', price:350, cost:220, category:'cat-8', stock:18, emoji:'🧴' },
    { name:'Bar Soap', sku:'PER003', price:80, cost:40, category:'cat-8', stock:60, emoji:'🧼' },
    { name:'Hand Sanitizer', sku:'PER004', price:250, cost:140, category:'cat-8', stock:25, emoji:'🫧' },
    { name:'Face Tissue Box', sku:'PER005', price:150, cost:80, category:'cat-8', stock:35, emoji:'🤧' },
    { name:'Deodorant', sku:'PER006', price:400, cost:260, category:'cat-8', stock:15, emoji:'✨' },
    { name:'Body Lotion', sku:'PER007', price:500, cost:320, category:'cat-8', stock:12, emoji:'🧴' },
    { name:'Rice 2kg', sku:'FRV007', price:280, cost:190, category:'cat-5', stock:50, emoji:'🍚' },
    { name:'Pasta 500g', sku:'FRV008', price:120, cost:70, category:'cat-5', stock:65, emoji:'🍝' },
  ];
  products.forEach(p => Store.create('products', p));

  // ── Customers ──
  const customers = [
    { name:'John Kamau', phone:'0712345678', email:'john@email.com', loyaltyPoints:1250, tier:'gold', totalSpent:45000, visits:32 },
    { name:'Mary Wanjiku', phone:'0723456789', email:'mary@email.com', loyaltyPoints:800, tier:'silver', totalSpent:28000, visits:20 },
    { name:'Peter Odhiambo', phone:'0734567890', email:'peter@email.com', loyaltyPoints:2100, tier:'platinum', totalSpent:78000, visits:55 },
    { name:'Grace Muthoni', phone:'0745678901', email:'grace@email.com', loyaltyPoints:350, tier:'bronze', totalSpent:12000, visits:10 },
    { name:'David Kipchoge', phone:'0756789012', email:'david@email.com', loyaltyPoints:600, tier:'silver', totalSpent:22000, visits:15 },
    { name:'Sarah Akinyi', phone:'0767890123', email:'sarah@email.com', loyaltyPoints:150, tier:'bronze', totalSpent:5000, visits:5 },
    { name:'James Mwangi', phone:'0778901234', email:'james@email.com', loyaltyPoints:1800, tier:'gold', totalSpent:62000, visits:45 },
    { name:'Ann Chebet', phone:'0789012345', email:'ann@email.com', loyaltyPoints:450, tier:'bronze', totalSpent:15000, visits:12 },
    { name:'Mike Otieno', phone:'0790123456', email:'mike@email.com', loyaltyPoints:950, tier:'silver', totalSpent:33000, visits:24 },
    { name:'Lucy Nyambura', phone:'0701234567', email:'lucy@email.com', loyaltyPoints:2500, tier:'platinum', totalSpent:92000, visits:68 },
    { name:'Tom Karanja', phone:'0711234567', email:'tom@email.com', loyaltyPoints:100, tier:'bronze', totalSpent:3500, visits:3 },
    { name:'Betty Wangari', phone:'0722234567', email:'betty@email.com', loyaltyPoints:700, tier:'silver', totalSpent:25000, visits:18 },
    { name:'Samuel Njoroge', phone:'0733234567', email:'samuel@email.com', loyaltyPoints:1500, tier:'gold', totalSpent:52000, visits:38 },
    { name:'Diana Auma', phone:'0744234567', email:'diana@email.com', loyaltyPoints:200, tier:'bronze', totalSpent:7000, visits:7 },
    { name:'Robert Kibet', phone:'0755234567', email:'robert@email.com', loyaltyPoints:3000, tier:'platinum', totalSpent:105000, visits:75 },
  ];
  customers.forEach(c => { c.credit = 0; Store.create('customers', c); });

  // ── Users ──
  const users = [
    { name:'Admin User', pin:'1234', role:'admin', email:'admin@pos.com' },
    { name:'Jane Manager', pin:'5678', role:'manager', email:'jane@pos.com' },
    { name:'Bob Cashier', pin:'0000', role:'cashier', email:'bob@pos.com' },
    { name:'Alice Cashier', pin:'1111', role:'cashier', email:'alice@pos.com' },
    { name:'Tom Manager', pin:'2222', role:'manager', email:'tom@pos.com' },
  ];
  users.forEach(u => Store.create('users', u));

  // ── Historical Transactions ──
  const paymentMethods = ['cash', 'card', 'mobile'];
  const allProducts = Store.getAll('products');
  const allCustomers = Store.getAll('customers');
  const txns = [];
  for (let d = 29; d >= 0; d--) {
    const dayTxns = 3 + Math.floor(Math.random() * 6);
    for (let t = 0; t < dayTxns; t++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      date.setHours(8 + Math.floor(Math.random() * 12), Math.floor(Math.random() * 60));
      const itemCount = 1 + Math.floor(Math.random() * 5);
      const items = [];
      const usedIdx = new Set();
      for (let i = 0; i < itemCount; i++) {
        let idx;
        do { idx = Math.floor(Math.random() * allProducts.length); } while (usedIdx.has(idx));
        usedIdx.add(idx);
        const prod = allProducts[idx];
        const qty = 1 + Math.floor(Math.random() * 3);
        items.push({ productId: prod.id, name: prod.name, price: prod.price, cost: prod.cost, quantity: qty, total: prod.price * qty });
      }
      const subtotal = items.reduce((s, i) => s + i.total, 0);
      const discount = Math.random() > 0.8 ? Math.round(subtotal * 0.05) : 0;
      const taxRate = 0.16;
      const taxableAmount = subtotal - discount;
      const tax = Math.round(taxableAmount * taxRate);
      const total = taxableAmount + tax;
      const cust = Math.random() > 0.4 ? allCustomers[Math.floor(Math.random() * allCustomers.length)] : null;
      txns.push({
        id: Utils.generateId(),
        txnId: Utils.generateTxnId(),
        items, subtotal, discount, tax, total,
        paymentMethod: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        amountPaid: total + (Math.random() > 0.5 ? Math.ceil(Math.random() * 500 / 50) * 50 : 0),
        customerId: cust ? cust.id : null,
        customerName: cust ? cust.name : 'Walk-in Customer',
        cashierId: users[2 + Math.floor(Math.random() * 2)].name,
        status: 'completed',
        createdAt: date.toISOString(),
        updatedAt: date.toISOString()
      });
    }
  }
  txns.forEach(tx => Store.create('transactions', tx));

  // ── Default Settings ──
  const settingsObj = {
    storeName: 'QuickMart POS',
    storeAddress: '123 Kenyatta Avenue, Nairobi',
    storePhone: '+254 712 345 678',
    currency: 'KSh',
    taxRate: 16,
    taxName: 'VAT',
    taxEnabled: true,
    lowStockThreshold: 10,
    receiptHeader: 'Thank you for shopping with us!',
    receiptFooter: 'Goods once sold cannot be returned without receipt.',
    theme: 'dark',
    autoLockMinutes: 15,
    loyaltyPointsPerAmount: 100,
    loyaltyPointsEarned: 1
  };
  localStorage.setItem('pos_settings', JSON.stringify(settingsObj));

  Store.markSeeded();
}
