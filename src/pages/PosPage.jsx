import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Trash2, 
  Minus, 
  Plus, 
  CreditCard, 
  DollarSign, 
  ShoppingBag, 
  Layers, 
  X,
  AlertTriangle,
  FolderOpen,
  Printer,
  ChevronRight,
  ScanBarcode
} from 'lucide-react';
import { mockApi } from '../services/mockApi';

const PosPage = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search and Category states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [scanMessage, setScanMessage] = useState({ text: '', type: '' });

  // POS Cart State
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');

  // Hold / Resume Bill State
  const [heldBills, setHeldBills] = useState(JSON.parse(localStorage.getItem('lakeesha_held_bills')) || []);
  const [heldBillsOpen, setHeldBillsOpen] = useState(false);

  // Checkout Receipt State
  const [checkoutResult, setCheckoutResult] = useState(null);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    localStorage.setItem('lakeesha_held_bills', JSON.stringify(heldBills));
  }, [heldBills]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const itemsData = await mockApi.getItems();
      const catsData = await mockApi.getCategories();
      setItems(itemsData);
      setCategories(catsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Add Item to Cart
  const handleAddToCart = (item) => {
    if (item.stock === 0) {
      alert(`"${item.name}" is out of stock!`);
      return;
    }

    setCart(prevCart => {
      const existingIdx = prevCart.findIndex(cartItem => cartItem.id === item.id);
      
      if (existingIdx > -1) {
        const newQty = prevCart[existingIdx].quantity + 1;
        if (newQty > item.stock) {
          alert(`Cannot add more "${item.name}". Only ${item.stock} units available in inventory.`);
          return prevCart;
        }
        const updatedCart = [...prevCart];
        updatedCart[existingIdx] = { ...updatedCart[existingIdx], quantity: newQty };
        return updatedCart;
      } else {
        return [...prevCart, { ...item, quantity: 1 }];
      }
    });
  };

  // Barcode / SKU Scan simulation handler
  const handleBarcodeSubmit = (e) => {
    e.preventDefault();
    setScanMessage({ text: '', type: '' });

    if (!barcodeInput.trim()) return;

    const matchedItem = items.find(item => item.sku.toUpperCase() === barcodeInput.trim().toUpperCase());

    if (matchedItem) {
      if (matchedItem.stock === 0) {
        setScanMessage({ text: `"${matchedItem.name}" is out of stock!`, type: 'error' });
      } else {
        handleAddToCart(matchedItem);
        setScanMessage({ text: `Added "${matchedItem.name}" to cart.`, type: 'success' });
        setBarcodeInput('');
      }
    } else {
      setScanMessage({ text: `No product matches SKU "${barcodeInput}"`, type: 'error' });
    }

    // Auto clear scan status alert after 3 seconds
    setTimeout(() => {
      setScanMessage({ text: '', type: '' });
    }, 3000);
  };

  // Adjust quantity from cart controls
  const handleUpdateQty = (itemId, change) => {
    setCart(prevCart => {
      const idx = prevCart.findIndex(c => c.id === itemId);
      if (idx === -1) return prevCart;

      const currentItem = items.find(i => i.id === itemId);
      const newQty = prevCart[idx].quantity + change;

      if (newQty <= 0) {
        // Remove item from cart
        return prevCart.filter(c => c.id !== itemId);
      }

      if (newQty > currentItem.stock) {
        alert(`Cannot increase quantity. Only ${currentItem.stock} units in stock.`);
        return prevCart;
      }

      const updatedCart = [...prevCart];
      updatedCart[idx] = { ...updatedCart[idx], quantity: newQty };
      return updatedCart;
    });
  };

  const handleRemoveFromCart = (itemId) => {
    setCart(prevCart => prevCart.filter(c => c.id !== itemId));
  };

  // Cart Hold & Resume functionality
  const handleHoldBill = () => {
    if (cart.length === 0) return;
    
    const newHeldBill = {
      id: 'held-' + Date.now(),
      items: [...cart],
      discount: parseFloat(discount) || 0,
      timestamp: new Date().toISOString(),
      total: calculateTotal()
    };

    setHeldBills(prev => [newHeldBill, ...prev]);
    setCart([]);
    setDiscount('');
    alert('Bill put on hold successfully!');
  };

  const handleResumeBill = (heldBill) => {
    setCart(heldBill.items);
    setDiscount(heldBill.discount > 0 ? heldBill.discount.toString() : '');
    setHeldBills(prev => prev.filter(b => b.id !== heldBill.id));
    setHeldBillsOpen(false);
  };

  // Math totals calculation
  const calculateSubtotal = () => {
    return cart.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0);
  };

  const calculateDiscount = () => {
    return parseFloat(discount) || 0;
  };

  const calculateTax = () => {
    const sub = calculateSubtotal();
    const disc = calculateDiscount();
    const taxable = Math.max(0, sub - disc);
    return taxable * 0.08; // 8% VAT
  };

  const calculateTotal = () => {
    const sub = calculateSubtotal();
    const disc = calculateDiscount();
    const tax = calculateTax();
    return Math.max(0, sub - disc + tax);
  };

  const handleCheckout = async () => {
    setCheckoutError('');
    if (cart.length === 0) return;

    setCheckoutLoading(true);
    try {
      const discVal = calculateDiscount();
      const invoice = await mockApi.checkout(cart, discVal, paymentMethod);
      
      // Update local item catalog in screen view state to reflect decremented stock
      const updatedItems = await mockApi.getItems();
      setItems(updatedItems);

      // Save checkout result to show receipt modal
      setCheckoutResult(invoice);
      setCart([]);
      setDiscount('');
    } catch (err) {
      setCheckoutError(err.message || 'Checkout failed.');
    } finally {
      setCheckoutLoading(false);
    }
  };

  // Reset checkout and launch fresh receipt
  const handleNewOrder = () => {
    setCheckoutResult(null);
  };

  // Item Grid Filtering
  const filteredProducts = items.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' ? true : item.categoryId === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="pos-page-wrapper">
      {/* LEFT PANEL: PRODUCT CATALOG SEARCH GRID */}
      <div className="pos-catalog-panel">
        <div className="catalog-header">
          {/* Scanner and search row */}
          <div className="catalog-controls-row">
            <div className="search-box pos-search">
              <Search className="search-icon" size={18} />
              <input 
                type="text" 
                placeholder="Find items by name or SKU..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="search-input"
              />
            </div>

            <form onSubmit={handleBarcodeSubmit} className="scanner-simulation-form">
              <div className="scanner-input-wrapper">
                <ScanBarcode className="scanner-icon" size={18} />
                <input
                  type="text"
                  placeholder="Scan / Type SKU & Enter"
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="scanner-input"
                />
              </div>
            </form>
          </div>

          {scanMessage.text && (
            <div className={`scan-alert ${scanMessage.type === 'error' ? 'scan-alert-error' : 'scan-alert-success'}`}>
              <span>{scanMessage.text}</span>
            </div>
          )}

          {/* Category Filter Pills scrollbar */}
          <div className="category-scroll-bar">
            <button 
              className={`category-pill ${selectedCategory === 'all' ? 'active-pill' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All Items
            </button>
            {categories.map(cat => (
              <button 
                key={cat.id}
                className={`category-pill ${selectedCategory === cat.id ? 'active-pill' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <div className="spinner" style={{ width: '2.5rem', height: '2.5rem', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)' }}></div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-catalog">
            <ShoppingBag size={48} className="text-muted" style={{ marginBottom: '1rem' }} />
            <h3>No Products Found</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Try adjusting filters or search string.</p>
          </div>
        ) : (
          <div className="product-grid">
            {filteredProducts.map(item => {
              const isOutOfStock = item.stock === 0;
              const isLowStock = item.stock > 0 && item.stock <= item.minStock;
              
              return (
                <div 
                  key={item.id} 
                  className={`product-card ${isOutOfStock ? 'card-disabled' : ''}`}
                  onClick={() => !isOutOfStock && handleAddToCart(item)}
                >
                  <div className="product-card-body">
                    <span className="product-sku">{item.sku}</span>
                    <h3 className="product-name">{item.name}</h3>
                    
                    <div className="product-card-footer">
                      <span className="product-price">Rs. {item.sellingPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                      
                      <span className={`badge ${isOutOfStock ? 'badge-danger' : isLowStock ? 'badge-warning' : 'badge-success'}`} style={{ fontSize: '0.675rem', padding: '0.15rem 0.35rem' }}>
                        {isOutOfStock ? 'Out' : isLowStock ? `Low (${item.stock})` : `${item.stock}`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* RIGHT PANEL: CART & CHECKOUT CONTROLS */}
      <div className="pos-cart-panel">
        <div className="cart-header">
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.25rem', fontWeight: 700 }}>
            <ShoppingBag size={20} className="text-primary" />
            <span>Active Order</span>
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => setHeldBillsOpen(true)} className="btn btn-secondary btn-icon-only" title="Open Held Bills">
              <FolderOpen size={16} />
              {heldBills.length > 0 && <span className="held-badge">{heldBills.length}</span>}
            </button>
            <button onClick={handleHoldBill} className="btn btn-secondary btn-sm" disabled={cart.length === 0} title="Put Order on Hold">
              <span>Hold</span>
            </button>
            <button onClick={() => setCart([])} className="btn btn-danger btn-sm" disabled={cart.length === 0}>
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Cart Listing */}
        <div className="cart-items-wrapper">
          {cart.length === 0 ? (
            <div className="empty-cart-state">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
              <h3>Shopping Cart Empty</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.825rem', marginTop: '0.25rem' }}>
                Select products from the grid or scan a barcode to add items.
              </p>
            </div>
          ) : (
            <div className="cart-items-list">
              {cart.map(item => (
                <div key={item.id} className="cart-item-row animate-slide-in">
                  <div className="cart-item-info">
                    <span className="cart-item-name">{item.name}</span>
                    <span className="cart-item-sku">{item.sku} • Rs. {item.sellingPrice.toFixed(2)} each</span>
                  </div>
                  
                  <div className="cart-item-actions">
                    <div className="qty-controls">
                      <button className="qty-btn" onClick={() => handleUpdateQty(item.id, -1)}>
                        <Minus size={12} />
                      </button>
                      <span className="qty-val">{item.quantity}</span>
                      <button className="qty-btn" onClick={() => handleUpdateQty(item.id, 1)}>
                        <Plus size={12} />
                      </button>
                    </div>
                    
                    <span className="cart-item-subtotal">
                      Rs. {(item.sellingPrice * item.quantity).toLocaleString(undefined, {minimumFractionDigits: 2})}
                    </span>
                    
                    <button className="cart-remove-btn" onClick={() => handleRemoveFromCart(item.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary calculations & checkout inputs */}
        <div className="cart-summary-section">
          {checkoutError && (
            <div className="error-alert" style={{ margin: '0.5rem 1rem', padding: '0.5rem 0.75rem' }}>
              <AlertTriangle size={14} />
              <span style={{ fontSize: '0.8rem' }}>{checkoutError}</span>
            </div>
          )}

          <div className="summary-calculation-rows">
            <div className="calc-row">
              <span>Subtotal:</span>
              <span className="calc-val">Rs. {calculateSubtotal().toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
            
            <div className="calc-row">
              <label htmlFor="flat-discount" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', cursor: 'pointer' }}>
                Discount (Rs.):
              </label>
              <input
                id="flat-discount"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="summary-discount-input"
                disabled={cart.length === 0}
              />
            </div>
            
            <div className="calc-row">
              <span>Tax (8%):</span>
              <span className="calc-val">Rs. {calculateTax().toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>

            <div className="total-calculation-row">
              <span>TOTAL DUE:</span>
              <span className="total-val">Rs. {calculateTotal().toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
            </div>
          </div>

          {/* Payment selector */}
          <div className="payment-method-container">
            <span className="payment-label">Payment Method</span>
            <div className="payment-options">
              {['Cash', 'Card', 'Mobile Pay'].map(method => (
                <button
                  key={method}
                  type="button"
                  className={`payment-btn ${paymentMethod === method ? 'active-payment' : ''}`}
                  onClick={() => setPaymentMethod(method)}
                  disabled={cart.length === 0}
                >
                  {method === 'Card' ? <CreditCard size={14} /> : method === 'Cash' ? <DollarSign size={14} /> : <ChevronRight size={14} />}
                  <span>{method}</span>
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={handleCheckout} 
            className="btn btn-primary checkout-btn" 
            disabled={cart.length === 0 || checkoutLoading}
          >
            {checkoutLoading ? (
              <span className="spinner"></span>
            ) : (
              <>
                <span>Complete Checkout</span>
                <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Held Bills Drawer / Modal */}
      {heldBillsOpen && (
        <div className="modal-overlay" onClick={() => setHeldBillsOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>Held Transactions</h3>
              <button className="btn-icon" onClick={() => setHeldBillsOpen(false)} style={{ border: 'none', background: 'transparent' }}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: '1rem' }}>
              {heldBills.length === 0 ? (
                <div className="text-center" style={{ padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
                  No orders currently on hold.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {heldBills.map(bill => (
                    <div key={bill.id} className="held-bill-card">
                      <div className="held-bill-details">
                        <span className="held-bill-time">{new Date(bill.timestamp).toLocaleTimeString()}</span>
                        <span className="held-bill-items-count">{bill.items.reduce((sum, i) => sum + i.quantity, 0)} items</span>
                      </div>
                      <div className="held-bill-actions">
                        <span className="held-bill-total">Rs. {bill.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        <button onClick={() => handleResumeBill(bill)} className="btn btn-primary btn-sm">
                          Resume
                        </button>
                        <button 
                          onClick={() => setHeldBills(prev => prev.filter(b => b.id !== bill.id))}
                          className="btn-icon" 
                          style={{ color: 'var(--danger)', padding: '0.4rem' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Invoice Receipt Modal Popup */}
      {checkoutResult && (
        <div className="modal-overlay">
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>Checkout Successful</h3>
              <button onClick={handleNewOrder} className="btn-icon" style={{ border: 'none', background: 'transparent' }}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ background: '#f3f4f6' }}>
              <div className="receipt">
                <div className="receipt-header">
                  <h2>LAKEESHA SUPER CENTER</h2>
                  <p>Pituwala Road, Elpitiya</p>
                  <p>Tel: +94 91 229 1234</p>
                </div>
                <p><strong>Invoice ID:</strong> {checkoutResult.id}</p>
                <p><strong>Date:</strong> {new Date(checkoutResult.timestamp).toLocaleString()}</p>
                <p><strong>Cashier:</strong> {checkoutResult.cashierName}</p>
                <p><strong>Method:</strong> {checkoutResult.paymentMethod}</p>
                <div className="receipt-divider"></div>
                
                {checkoutResult.items.map((item, idx) => (
                  <div key={idx} className="receipt-item">
                    <div>
                      {item.name}<br />
                      <small>{item.quantity} x Rs. {item.price.toFixed(2)}</small>
                    </div>
                    <div>Rs. {(item.quantity * item.price).toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                  </div>
                ))}
                
                <div className="receipt-divider"></div>
                <div className="receipt-item">
                  <span>Subtotal:</span>
                  <span>Rs. {checkoutResult.subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                {checkoutResult.discount > 0 && (
                  <div className="receipt-item" style={{ color: 'red' }}>
                    <span>Discount:</span>
                    <span>-Rs. {checkoutResult.discount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                )}
                <div className="receipt-item">
                  <span>Tax (8%):</span>
                  <span>Rs. {checkoutResult.tax.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                <div className="receipt-divider"></div>
                <div className="receipt-total-row">
                  <span>TOTAL:</span>
                  <span>Rs. {checkoutResult.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                <div className="receipt-footer">
                  <p>Thank You For Shopping!</p>
                  <p>Software Powered by Lakeesha Super Center</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleNewOrder}>
                Dismiss
              </button>
              <button className="btn btn-primary" onClick={() => window.print()}>
                <Printer size={16} />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        /* Master Layout split */
        .pos-page-wrapper {
          display: grid;
          grid-template-columns: 1fr 400px;
          height: calc(100vh - var(--header-height));
          width: 100%;
          overflow: hidden;
          background-color: var(--bg-primary);
        }

        @media (max-width: 1024px) {
          .pos-page-wrapper {
            grid-template-columns: 1fr;
            height: auto;
            overflow-y: auto;
          }
          .pos-catalog-panel, .pos-cart-panel {
            height: auto !important;
            overflow-y: visible !important;
          }
        }

        /* Catalog styles */
        .pos-catalog-panel {
          display: flex;
          flex-direction: column;
          padding: 1.5rem;
          height: 100%;
          overflow-y: auto;
          border-right: 1px solid var(--border-color);
        }

        .catalog-header {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .catalog-controls-row {
          display: flex;
          gap: 1rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .pos-search {
          flex: 1.5;
          min-width: 200px;
        }

        .scanner-simulation-form {
          flex: 1;
          min-width: 180px;
        }

        .scanner-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .scanner-icon {
          position: absolute;
          left: 0.875rem;
          color: var(--primary);
          pointer-events: none;
        }

        .scanner-input {
          width: 100%;
          padding: 0.625rem 0.875rem 0.625rem 2.5rem;
          font-size: 0.875rem;
          font-family: var(--font-sans);
          background-color: var(--bg-secondary);
          border: 1px solid var(--primary-glow);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          outline: none;
        }

        .scanner-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 10px rgba(99, 102, 241, 0.2);
        }

        .scan-alert {
          padding: 0.5rem 1rem;
          font-size: 0.825rem;
          border-radius: var(--radius-sm);
          animation: slideIn 0.2s ease-out;
        }

        .scan-alert-success {
          background-color: var(--success-glow);
          border: 1px solid var(--success);
          color: var(--success);
        }

        .scan-alert-error {
          background-color: var(--danger-glow);
          border: 1px solid var(--danger);
          color: var(--danger);
        }

        /* Horizontally scrollable category pills */
        .category-scroll-bar {
          display: flex;
          gap: 0.5rem;
          overflow-x: auto;
          padding-bottom: 0.5rem;
        }

        .category-pill {
          padding: 0.4rem 1rem;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 9999px;
          color: var(--text-secondary);
          cursor: pointer;
          font-weight: 500;
          font-size: 0.85rem;
          white-space: nowrap;
          transition: all 0.2s ease;
        }

        .category-pill:hover {
          background-color: var(--bg-surface-hover);
          color: var(--text-primary);
        }

        .active-pill {
          background-color: var(--primary) !important;
          color: #ffffff !important;
          border-color: var(--primary) !important;
        }

        /* Product Cards Grid */
        .product-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
          gap: 1rem;
        }

        .product-card {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          cursor: pointer;
          transition: all 0.2s ease;
          overflow: hidden;
          position: relative;
        }

        .product-card:hover {
          transform: translateY(-2px);
          border-color: var(--primary);
          box-shadow: var(--shadow-md), var(--primary-glow) 0 4px 12px;
        }

        .product-card-body {
          padding: 1rem;
          display: flex;
          flex-direction: column;
          height: 100%;
          justify-content: space-between;
          min-height: 110px;
        }

        .product-sku {
          font-size: 0.675rem;
          font-family: monospace;
          color: var(--text-muted);
        }

        .product-name {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-top: 0.25rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          height: 2.6rem;
          line-height: 1.3;
        }

        .product-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 0.5rem;
        }

        .product-price {
          font-size: 1rem;
          font-weight: 700;
          color: var(--primary);
        }

        .card-disabled {
          opacity: 0.5;
          cursor: not-allowed !important;
          border-color: var(--border-color) !important;
        }

        .card-disabled:hover {
          transform: none !important;
          box-shadow: none !important;
        }

        .empty-catalog {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          color: var(--text-muted);
        }

        /* Cart Side panel */
        .pos-cart-panel {
          display: flex;
          flex-direction: column;
          background-color: var(--bg-secondary);
          height: 100%;
          overflow: hidden;
        }

        .cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem 1.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .btn-icon-only {
          padding: 0.4rem;
          border-radius: var(--radius-sm);
          position: relative;
        }

        .held-badge {
          position: absolute;
          top: -4px;
          right: -4px;
          background-color: var(--warning);
          color: #000;
          font-size: 0.65rem;
          font-weight: bold;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cart-items-wrapper {
          flex: 1;
          overflow-y: auto;
          padding: 1rem 0;
        }

        .empty-cart-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
          color: var(--text-muted);
        }

        .cart-items-list {
          display: flex;
          flex-direction: column;
        }

        .cart-item-row {
          display: flex;
          flex-direction: column;
          padding: 0.875rem 1.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .cart-item-row:hover {
          background-color: var(--bg-surface);
        }

        .cart-item-info {
          display: flex;
          flex-direction: column;
        }

        .cart-item-name {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .cart-item-sku {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 0.125rem;
        }

        .cart-item-actions {
          display: flex;
          align-items: center;
          margin-top: 0.5rem;
          justify-content: space-between;
        }

        .qty-controls {
          display: flex;
          align-items: center;
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: 6px;
          overflow: hidden;
        }

        .qty-btn {
          border: none;
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .qty-btn:hover {
          background-color: var(--bg-surface-hover);
          color: var(--text-primary);
        }

        .qty-val {
          padding: 0 0.5rem;
          font-size: 0.825rem;
          font-weight: bold;
          min-width: 20px;
          text-align: center;
          color: var(--text-primary);
        }

        .cart-item-subtotal {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-left: auto;
          margin-right: 1.5rem;
        }

        .cart-remove-btn {
          border: none;
          background: transparent;
          color: var(--text-muted);
          cursor: pointer;
        }

        .cart-remove-btn:hover {
          color: var(--danger);
        }

        /* Cart Summary values block */
        .cart-summary-section {
          background-color: var(--bg-primary);
          border-top: 1px solid var(--border-color);
          padding: 1.25rem 1.5rem;
        }

        .summary-calculation-rows {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1rem;
        }

        .calc-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .calc-val {
          color: var(--text-primary);
          font-weight: 500;
        }

        .summary-discount-input {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 4px;
          color: var(--text-primary);
          padding: 0.25rem 0.5rem;
          width: 80px;
          text-align: right;
          font-family: var(--font-sans);
          font-size: 0.875rem;
          outline: none;
        }

        .summary-discount-input:focus {
          border-color: var(--border-active);
        }

        .total-calculation-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-weight: 800;
          font-size: 1.15rem;
          color: var(--text-primary);
          border-top: 1px dashed var(--border-color);
          padding-top: 0.75rem;
          margin-top: 0.25rem;
        }

        .total-val {
          color: var(--primary);
        }

        /* Payment Selector buttons grid */
        .payment-method-container {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1.25rem;
        }

        .payment-label {
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-secondary);
        }

        .payment-options {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 0.5rem;
        }

        .payment-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          padding: 0.5rem;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          font-family: inherit;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .payment-btn:hover:not(:disabled) {
          border-color: var(--border-active);
          color: var(--text-primary);
        }

        .active-payment {
          background-color: var(--primary-glow) !important;
          border-color: var(--primary) !important;
          color: var(--primary) !important;
        }

        .checkout-btn {
          width: 100%;
          padding: 0.875rem;
          font-size: 1rem;
        }

        /* Held bills entries */
        .held-bill-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem;
          border: 1px solid var(--border-color);
          background-color: var(--bg-primary);
          border-radius: var(--radius-sm);
        }

        .held-bill-details {
          display: flex;
          flex-direction: column;
        }

        .held-bill-time {
          font-size: 0.85rem;
          font-weight: bold;
          color: var(--text-primary);
        }

        .held-bill-items-count {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .held-bill-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .held-bill-total {
          font-size: 0.95rem;
          font-weight: bold;
          color: var(--primary);
        }
      `}</style>
    </div>
  );
};

export default PosPage;
