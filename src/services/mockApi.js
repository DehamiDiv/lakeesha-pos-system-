// Spring Boot REST Backend API Service with Smart Offline/Demo Fallback
// Configured for both live backend deployment (via VITE_API_BASE_URL) and Vercel static demo showcase

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Initial Mock Seed Data
const DEFAULT_CATEGORIES = [
  { id: 1, name: 'Dry Rations', description: 'Sillara Badu - Rice, flour, sugar, lentils, and grains.' },
  { id: 2, name: 'Dairy & Beverages', description: 'Milk powder, tea leaves, butter, and beverages.' },
  { id: 3, name: 'Household Essentials', description: 'Soaps, detergents, cleaning products, and essentials.' }
];

const DEFAULT_ITEMS = [
  { id: 1, name: 'Keeri Samba Rice 1kg', sku: 'GR-KS-001', categoryId: 1, costPrice: 280.00, sellingPrice: 320.00, stock: 120, minStock: 20 },
  { id: 2, name: 'Red Dhal (Parippu) 1kg', sku: 'GR-RD-002', categoryId: 1, costPrice: 240.00, sellingPrice: 285.00, stock: 80, minStock: 15 },
  { id: 3, name: 'White Sugar 1kg', sku: 'GR-WS-003', categoryId: 1, costPrice: 220.00, sellingPrice: 260.00, stock: 150, minStock: 25 },
  { id: 4, name: 'Coconut Oil 1L Bottle', sku: 'GR-CO-004', categoryId: 1, costPrice: 580.00, sellingPrice: 650.00, stock: 50, minStock: 10 },
  { id: 5, name: 'Watawala Tea 200g', sku: 'DY-WT-005', categoryId: 2, costPrice: 330.00, sellingPrice: 380.00, stock: 60, minStock: 12 },
  { id: 6, name: 'Anchor Milk Powder 400g', sku: 'DY-AM-006', categoryId: 2, costPrice: 950.00, sellingPrice: 1050.00, stock: 12, minStock: 15 },
  { id: 7, name: 'Sunlight Soap 115g', sku: 'HH-SL-007', categoryId: 3, costPrice: 95.00, sellingPrice: 110.00, stock: 200, minStock: 30 },
  { id: 8, name: 'Munchee Cream Cracker 125g', sku: 'HH-MC-008', categoryId: 3, costPrice: 155.00, sellingPrice: 180.00, stock: 8, minStock: 15 }
];

const DEFAULT_USERS = [
  { id: 1, email: 'admin@lakeesha.com', altEmail: 'admin@pos.com', password: 'admin123', name: 'Admin Manager', role: 'admin' },
  { id: 2, email: 'cashier@lakeesha.com', altEmail: 'cashier@pos.com', password: 'cashier123', name: 'Cashier Staff', role: 'cashier' }
];

const DEFAULT_TRANSACTIONS = [
  {
    id: 'tx-101',
    items: [
      { itemId: 1, name: 'Keeri Samba Rice 1kg', quantity: 2, price: 320.00, costPrice: 280.00 },
      { itemId: 3, name: 'White Sugar 1kg', quantity: 1, price: 260.00, costPrice: 220.00 }
    ],
    subtotal: 900.00,
    discount: 0,
    tax: 0,
    total: 900.00,
    paymentMethod: 'cash',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    cashierName: 'Cashier Staff'
  },
  {
    id: 'tx-102',
    items: [
      { itemId: 6, name: 'Anchor Milk Powder 400g', quantity: 1, price: 1050.00, costPrice: 950.00 },
      { itemId: 5, name: 'Watawala Tea 200g', quantity: 1, price: 380.00, costPrice: 330.00 }
    ],
    subtotal: 1430.00,
    discount: 50.00,
    tax: 0,
    total: 1380.00,
    paymentMethod: 'card',
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    cashierName: 'Admin Manager'
  }
];

const DEFAULT_STOCK_LOGS = [
  {
    id: 1,
    itemId: 6,
    quantity: 10,
    type: 'restock',
    note: 'Initial stock intake from wholesale distributor',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
    userName: 'Admin Manager'
  },
  {
    id: 2,
    itemId: 8,
    quantity: -5,
    type: 'adjust',
    note: 'Damaged packaging write-off',
    timestamp: new Date(Date.now() - 43200000).toISOString(),
    userName: 'Admin Manager'
  }
];

// Helper to get / initialize client-side demo storage
const getStorageData = (key, fallback) => {
  try {
    const data = localStorage.getItem(`lakeesha_${key}`);
    return data ? JSON.parse(data) : fallback;
  } catch (e) {
    return fallback;
  }
};

const setStorageData = (key, value) => {
  try {
    localStorage.setItem(`lakeesha_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error('Storage quota error', e);
  }
};

// Generate a dummy JWT token for demo mode that won't fail decode
const createDemoJwt = (user) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(JSON.stringify({
    sub: user.email,
    name: user.name,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (86400 * 30) // 30 days
  }));
  const signature = btoa('demo_lakeesha_signature');
  return `${header}.${payload}.${signature}`;
};

// API request helper with authorization header injection and graceful offline demo fallback
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('lakeesha_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Set short timeout when checking local backend to avoid hanging if offline
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4000);

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Request failed with status ${response.status}`);
    }

    const contentType = response.headers.get("content-type");
    if (contentType && contentType.indexOf("application/json") !== -1) {
      return response.json();
    }
    return response.text();
  } catch (err) {
    clearTimeout(timeoutId);
    // Rethrow to allow fallback execution
    throw err;
  }
};

export const mockApi = {
  // --- AUTHENTICATION ---
  login: async (email, password) => {
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      
      localStorage.setItem('lakeesha_token', data.token);
      const userData = { name: data.name, email: data.email, role: data.role };
      localStorage.setItem('lakeesha_current_user', JSON.stringify(userData));
      return { token: data.token, user: userData };
    } catch (apiError) {
      console.warn('Backend unavailable, validating against Demo Credentials:', apiError.message);
      
      // Fallback Demo Login
      const cleanEmail = (email || '').trim().toLowerCase();
      const user = DEFAULT_USERS.find(
        u => (u.email.toLowerCase() === cleanEmail || u.altEmail.toLowerCase() === cleanEmail) && u.password === password
      );

      if (user) {
        const demoToken = createDemoJwt(user);
        const userData = { name: user.name, email: user.email, role: user.role };
        localStorage.setItem('lakeesha_token', demoToken);
        localStorage.setItem('lakeesha_current_user', JSON.stringify(userData));
        return { token: demoToken, user: userData };
      }

      throw new Error('Invalid email or password. Use demo credentials (admin@pos.com / admin123).');
    }
  },

  getCurrentUser: () => {
    const token = localStorage.getItem('lakeesha_token');
    if (!token) return null;
    
    try {
      const parts = token.split('.');
      if (parts.length === 3) {
        const payload = JSON.parse(atob(parts[1]));
        if (payload.exp && payload.exp * 1000 < Date.now()) {
          localStorage.removeItem('lakeesha_token');
          localStorage.removeItem('lakeesha_current_user');
          return null;
        }
      }
    } catch (e) {
      // Ignore parse errors
    }
    
    const userStr = localStorage.getItem('lakeesha_current_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  logout: () => {
    localStorage.removeItem('lakeesha_token');
    localStorage.removeItem('lakeesha_current_user');
    return true;
  },

  // --- CATEGORIES ---
  getCategories: async () => {
    try {
      return await apiFetch('/api/categories');
    } catch (e) {
      return getStorageData('categories', DEFAULT_CATEGORIES);
    }
  },

  addCategory: async (categoryData) => {
    try {
      return await apiFetch('/api/categories', {
        method: 'POST',
        body: JSON.stringify({
          name: categoryData.name,
          description: categoryData.description || ''
        })
      });
    } catch (e) {
      const cats = getStorageData('categories', DEFAULT_CATEGORIES);
      const newCat = {
        id: Date.now(),
        name: categoryData.name,
        description: categoryData.description || ''
      };
      const updated = [...cats, newCat];
      setStorageData('categories', updated);
      return newCat;
    }
  },

  updateCategory: async (id, categoryData) => {
    try {
      return await apiFetch(`/api/categories/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: categoryData.name,
          description: categoryData.description || ''
        })
      });
    } catch (e) {
      const cats = getStorageData('categories', DEFAULT_CATEGORIES);
      const updated = cats.map(c => c.id === parseInt(id) ? { ...c, ...categoryData } : c);
      setStorageData('categories', updated);
      return { id: parseInt(id), ...categoryData };
    }
  },

  deleteCategory: async (id) => {
    try {
      await apiFetch(`/api/categories/${id}`, {
        method: 'DELETE'
      });
      return true;
    } catch (e) {
      const cats = getStorageData('categories', DEFAULT_CATEGORIES);
      const updated = cats.filter(c => c.id !== parseInt(id));
      setStorageData('categories', updated);
      return true;
    }
  },

  // --- ITEMS ---
  getItems: async () => {
    try {
      const items = await apiFetch('/api/items');
      return items.map(item => ({
        id: item.id,
        name: item.name,
        sku: item.sku,
        categoryId: item.category ? item.category.id : null,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        stock: item.stock,
        minStock: item.minStock
      }));
    } catch (e) {
      return getStorageData('items', DEFAULT_ITEMS);
    }
  },

  addItem: async (itemData) => {
    try {
      const payload = {
        name: itemData.name,
        sku: itemData.sku.toUpperCase(),
        category: { id: parseInt(itemData.categoryId) },
        costPrice: parseFloat(itemData.costPrice) || 0,
        sellingPrice: parseFloat(itemData.sellingPrice) || 0,
        stock: parseInt(itemData.stock) || 0,
        minStock: parseInt(itemData.minStock) || 5
      };

      const item = await apiFetch('/api/items', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return {
        id: item.id,
        name: item.name,
        sku: item.sku,
        categoryId: item.category ? item.category.id : null,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        stock: item.stock,
        minStock: item.minStock
      };
    } catch (e) {
      const items = getStorageData('items', DEFAULT_ITEMS);
      const newItem = {
        id: Date.now(),
        name: itemData.name,
        sku: itemData.sku.toUpperCase(),
        categoryId: parseInt(itemData.categoryId),
        costPrice: parseFloat(itemData.costPrice) || 0,
        sellingPrice: parseFloat(itemData.sellingPrice) || 0,
        stock: parseInt(itemData.stock) || 0,
        minStock: parseInt(itemData.minStock) || 5
      };
      const updated = [newItem, ...items];
      setStorageData('items', updated);
      return newItem;
    }
  },

  updateItem: async (id, itemData) => {
    try {
      const payload = {
        name: itemData.name,
        sku: itemData.sku.toUpperCase(),
        category: { id: parseInt(itemData.categoryId) },
        costPrice: parseFloat(itemData.costPrice) || 0,
        sellingPrice: parseFloat(itemData.sellingPrice) || 0,
        minStock: parseInt(itemData.minStock) || 5
      };

      const item = await apiFetch(`/api/items/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });

      return {
        id: item.id,
        name: item.name,
        sku: item.sku,
        categoryId: item.category ? item.category.id : null,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        stock: item.stock,
        minStock: item.minStock
      };
    } catch (e) {
      const items = getStorageData('items', DEFAULT_ITEMS);
      const updated = items.map(it => it.id === parseInt(id) ? {
        ...it,
        name: itemData.name,
        sku: itemData.sku.toUpperCase(),
        categoryId: parseInt(itemData.categoryId),
        costPrice: parseFloat(itemData.costPrice) || 0,
        sellingPrice: parseFloat(itemData.sellingPrice) || 0,
        minStock: parseInt(itemData.minStock) || 5
      } : it);
      setStorageData('items', updated);
      return updated.find(it => it.id === parseInt(id));
    }
  },

  deleteItem: async (id) => {
    try {
      await apiFetch(`/api/items/${id}`, {
        method: 'DELETE'
      });
      return true;
    } catch (e) {
      const items = getStorageData('items', DEFAULT_ITEMS);
      const updated = items.filter(it => it.id !== parseInt(id));
      setStorageData('items', updated);
      return true;
    }
  },

  // --- STOCK MANAGEMENT ---
  updateStock: async (itemId, quantityChange, note) => {
    try {
      const payload = {
        itemId: parseInt(itemId),
        quantity: parseInt(quantityChange),
        type: 'adjust',
        note: note || 'Manual adjustment'
      };

      const item = await apiFetch('/api/stock/adjust', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return {
        id: item.id,
        name: item.name,
        sku: item.sku,
        categoryId: item.category ? item.category.id : null,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice,
        stock: item.stock,
        minStock: item.minStock
      };
    } catch (e) {
      const items = getStorageData('items', DEFAULT_ITEMS);
      let updatedItem = null;
      const updated = items.map(it => {
        if (it.id === parseInt(itemId)) {
          const newStock = Math.max(0, it.stock + parseInt(quantityChange));
          updatedItem = { ...it, stock: newStock };
          return updatedItem;
        }
        return it;
      });
      setStorageData('items', updated);

      // Append to stock logs
      const logs = getStorageData('stock_logs', DEFAULT_STOCK_LOGS);
      const currentUser = mockApi.getCurrentUser();
      const newLog = {
        id: Date.now(),
        itemId: parseInt(itemId),
        quantity: parseInt(quantityChange),
        type: parseInt(quantityChange) >= 0 ? 'restock' : 'adjust',
        note: note || 'Manual stock update',
        timestamp: new Date().toISOString(),
        userName: currentUser ? currentUser.name : 'System User'
      };
      setStorageData('stock_logs', [newLog, ...logs]);

      return updatedItem;
    }
  },

  getStockLogs: async () => {
    try {
      const logs = await apiFetch('/api/stock/logs');
      return logs.map(log => ({
        id: log.id,
        itemId: log.item ? log.item.id : null,
        quantity: log.quantity,
        type: log.type,
        note: log.note,
        timestamp: log.timestamp,
        userName: log.operatorName
      }));
    } catch (e) {
      return getStorageData('stock_logs', DEFAULT_STOCK_LOGS);
    }
  },

  // --- POINT OF SALE (POS) TRANSACTIONS ---
  checkout: async (cartItems, discount, paymentMethod) => {
    try {
      const payload = {
        items: cartItems.map(item => ({
          itemId: parseInt(item.id),
          quantity: parseInt(item.quantity)
        })),
        discount: parseFloat(discount) || 0.0,
        paymentMethod
      };

      const tx = await apiFetch('/api/transactions/checkout', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      return {
        id: 'tx-' + tx.id,
        items: tx.items.map(ti => ({
          itemId: ti.item ? ti.item.id : null,
          name: ti.name,
          quantity: ti.quantity,
          price: ti.price,
          costPrice: ti.costPrice
        })),
        subtotal: tx.subtotal,
        discount: tx.discount,
        tax: tx.tax,
        total: tx.total,
        paymentMethod: tx.paymentMethod,
        timestamp: tx.timestamp,
        cashierId: null,
        cashierName: tx.cashierName
      };
    } catch (e) {
      // Local demo checkout fallback
      const items = getStorageData('items', DEFAULT_ITEMS);
      const txItems = [];
      let subtotal = 0;

      cartItems.forEach(cartItem => {
        const item = items.find(it => it.id === parseInt(cartItem.id));
        const price = item ? item.sellingPrice : (cartItem.price || 0);
        const costPrice = item ? item.costPrice : 0;
        const qty = parseInt(cartItem.quantity);
        subtotal += price * qty;

        txItems.push({
          itemId: cartItem.id,
          name: cartItem.name,
          quantity: qty,
          price,
          costPrice
        });

        // Decrement local stock
        if (item) {
          item.stock = Math.max(0, item.stock - qty);
        }
      });
      setStorageData('items', items);

      const discVal = parseFloat(discount) || 0.0;
      const total = Math.max(0, subtotal - discVal);
      const currentUser = mockApi.getCurrentUser();

      const newTx = {
        id: 'tx-' + Date.now().toString().slice(-6),
        items: txItems,
        subtotal,
        discount: discVal,
        tax: 0,
        total,
        paymentMethod: paymentMethod || 'cash',
        timestamp: new Date().toISOString(),
        cashierName: currentUser ? currentUser.name : 'Cashier Staff'
      };

      const txs = getStorageData('transactions', DEFAULT_TRANSACTIONS);
      setStorageData('transactions', [newTx, ...txs]);

      return newTx;
    }
  },

  // --- DASHBOARD REPORTS ---
  getDashboardStats: async () => {
    try {
      const stats = await apiFetch('/api/transactions/dashboard-stats');
      const txs = await apiFetch('/api/transactions');
      const items = await apiFetch('/api/items');
      
      const recentSales = txs.slice(0, 5).map(tx => ({
        id: 'tx-' + tx.id,
        items: tx.items.map(ti => ({
          itemId: ti.item ? ti.item.id : null,
          name: ti.name,
          quantity: ti.quantity,
          price: ti.price
        })),
        subtotal: tx.subtotal,
        discount: tx.discount,
        tax: tx.tax,
        total: tx.total,
        paymentMethod: tx.paymentMethod,
        timestamp: tx.timestamp,
        cashierName: tx.cashierName
      }));

      const itemSalesMap = {};
      txs.forEach(tx => {
        tx.items.forEach(ti => {
          const itemId = ti.item ? ti.item.id : 'unknown';
          if (!itemSalesMap[itemId]) {
            itemSalesMap[itemId] = { name: ti.name, quantity: 0, salesVal: 0 };
          }
          itemSalesMap[itemId].quantity += ti.quantity;
          itemSalesMap[itemId].salesVal += ti.price * ti.quantity;
        });
      });

      const topSellingItems = Object.values(itemSalesMap)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      return {
        totalRevenue: stats.totalSales,
        totalProfit: stats.totalProfit,
        transactionCount: stats.totalTransactions,
        itemCount: items.length,
        lowStockCount: stats.lowStockCount,
        topSellingItems,
        recentSales
      };
    } catch (e) {
      // Offline / Demo dashboard analytics calculation
      const txs = getStorageData('transactions', DEFAULT_TRANSACTIONS);
      const items = getStorageData('items', DEFAULT_ITEMS);

      let totalRevenue = 0;
      let totalCost = 0;

      txs.forEach(tx => {
        totalRevenue += tx.total || 0;
        tx.items.forEach(ti => {
          totalCost += (ti.costPrice || 0) * (ti.quantity || 1);
        });
      });

      const totalProfit = Math.max(0, totalRevenue - totalCost);
      const lowStockCount = items.filter(it => it.stock <= it.minStock).length;

      const itemSalesMap = {};
      txs.forEach(tx => {
        tx.items.forEach(ti => {
          const name = ti.name || 'Item';
          if (!itemSalesMap[name]) {
            itemSalesMap[name] = { name, quantity: 0, salesVal: 0 };
          }
          itemSalesMap[name].quantity += ti.quantity;
          itemSalesMap[name].salesVal += (ti.price || 0) * ti.quantity;
        });
      });

      const topSellingItems = Object.values(itemSalesMap)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

      return {
        totalRevenue,
        totalProfit,
        transactionCount: txs.length,
        itemCount: items.length,
        lowStockCount,
        topSellingItems,
        recentSales: txs.slice(0, 5)
      };
    }
  }
};
