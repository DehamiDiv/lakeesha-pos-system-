// Spring Boot REST Backend API Service with JWT authentication
const API_BASE = 'http://localhost:8080';

// API request helper with authorization header injection
const apiFetch = async (endpoint, options = {}) => {
  const token = localStorage.getItem('lakeesha_token');
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request failed with status ${response.status}`);
  }

  // Handle empty bodies (like register endpoints returning plain strings)
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    return response.json();
  }
  return response.text();
};

export const mockApi = {
  // --- AUTHENTICATION ---
  login: async (email, password) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    
    // Save credentials inside client storage
    localStorage.setItem('lakeesha_token', data.token);
    const userData = { name: data.name, email: data.email, role: data.role };
    localStorage.setItem('lakeesha_current_user', JSON.stringify(userData));
    return { token: data.token, user: userData };
  },

  getCurrentUser: () => {
    const token = localStorage.getItem('lakeesha_token');
    if (!token) return null;
    
    try {
      // Decode JWT payload locally to verify expiration
      const parts = token.split('.');
      if (parts.length !== 3) return null;
      const payload = JSON.parse(atob(parts[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem('lakeesha_token');
        localStorage.removeItem('lakeesha_current_user');
        return null;
      }
    } catch (e) {
      return null;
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
    return apiFetch('/api/categories');
  },

  addCategory: async (categoryData) => {
    return apiFetch('/api/categories', {
      method: 'POST',
      body: JSON.stringify({
        name: categoryData.name,
        description: categoryData.description || ''
      })
    });
  },

  updateCategory: async (id, categoryData) => {
    return apiFetch(`/api/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: categoryData.name,
        description: categoryData.description || ''
      })
    });
  },

  deleteCategory: async (id) => {
    await apiFetch(`/api/categories/${id}`, {
      method: 'DELETE'
    });
    return true;
  },

  // --- ITEMS ---
  getItems: async () => {
    const items = await apiFetch('/api/items');
    // Adapt nested JPA category entity to flat categoryId expected by React UI components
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
  },

  addItem: async (itemData) => {
    const payload = {
      name: itemData.name,
      sku: itemData.sku.toUpperCase(),
      category: { id: parseInt(itemData.categoryId) }, // nested Category reference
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
  },

  updateItem: async (id, itemData) => {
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
  },

  deleteItem: async (id) => {
    await apiFetch(`/api/items/${id}`, {
      method: 'DELETE'
    });
    return true;
  },

  // --- STOCK MANAGEMENT ---
  updateStock: async (itemId, quantityChange, note) => {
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
  },

  getStockLogs: async () => {
    const logs = await apiFetch('/api/stock/logs');
    // Map backend StockLog attributes to UI schema names
    return logs.map(log => ({
      id: log.id,
      itemId: log.item ? log.item.id : null,
      quantity: log.quantity,
      type: log.type,
      note: log.note,
      timestamp: log.timestamp,
      userName: log.operatorName
    }));
  },

  // --- POINT OF SALE (POS) TRANSACTIONS ---
  checkout: async (cartItems, discount, paymentMethod) => {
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

    // Adapt nested TransactionItem layout to flat list expected by React invoicing template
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
  },

  // --- DASHBOARD REPORTS ---
  getDashboardStats: async () => {
    const stats = await apiFetch('/api/transactions/dashboard-stats');
    const txs = await apiFetch('/api/transactions');
    const items = await apiFetch('/api/items');
    
    // Adapt transaction log to recent sales DTO lists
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

    // Calculate top selling items locally for the dashboard charts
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
  }
};
