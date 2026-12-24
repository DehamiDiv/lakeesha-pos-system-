import React, { useState, useEffect } from 'react';
import { 
  ArrowUp, 
  ArrowDown, 
  Search, 
  Activity, 
  ShieldAlert, 
  CheckCircle,
  X,
  AlertTriangle,
  History,
  ClipboardList
} from 'lucide-react';
import { mockApi } from '../services/mockApi';

const StockPage = () => {
  const [items, setItems] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('inventory'); // inventory, logs

  // Quick Adjust Modal State
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [adjustType, setAdjustType] = useState('add'); // add, subtract
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [adjustError, setAdjustError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const itemsData = await mockApi.getItems();
      const logsData = await mockApi.getStockLogs();
      
      // Sort logs descending by timestamp
      const sortedLogs = [...logsData].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      setItems(itemsData);
      setLogs(sortedLogs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdjust = (item) => {
    setSelectedItem(item);
    setAdjustType('add');
    setAdjustQty('');
    setAdjustNote('');
    setAdjustError('');
    setAdjustModalOpen(true);
  };

  const handleCloseAdjust = () => {
    setSelectedItem(null);
    setAdjustModalOpen(false);
    setAdjustError('');
  };

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    setAdjustError('');

    const qty = parseInt(adjustQty);
    if (!qty || qty <= 0 || isNaN(qty)) {
      setAdjustError('Please enter a valid quantity greater than 0.');
      return;
    }

    if (!adjustNote.trim()) {
      setAdjustError('Please provide a reason or note for this adjustment.');
      return;
    }

    // Determine quantity change (positive or negative)
    const quantityChange = adjustType === 'add' ? qty : -qty;

    setSubmitLoading(true);
    try {
      await mockApi.updateStock(selectedItem.id, quantityChange, adjustNote);
      await fetchData();
      handleCloseAdjust();
    } catch (err) {
      setAdjustError(err.message || 'Failed to adjust stock level.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const getItemName = (itemId) => {
    const item = items.find(i => i.id === itemId);
    return item ? item.name : `Deleted Product (${itemId})`;
  };

  const getItemSku = (itemId) => {
    const item = items.find(i => i.id === itemId);
    return item ? item.sku : 'N/A';
  };

  // Stock Summary statistics
  const totalStockItems = items.reduce((sum, item) => sum + item.stock, 0);
  const lowStockItemsCount = items.filter(item => item.stock > 0 && item.stock <= item.minStock).length;
  const outOfStockCount = items.filter(item => item.stock === 0).length;

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper to draw progress bars for stock fullness
  const getStockPercentage = (item) => {
    const doubleMin = item.minStock * 2;
    if (item.stock === 0) return 0;
    // Map stock percentage relative to a safe operating level
    const pct = Math.min(100, Math.round((item.stock / doubleMin) * 100));
    return pct;
  };

  const getStockColorClass = (item) => {
    if (item.stock === 0) return 'progress-red';
    if (item.stock <= item.minStock) return 'progress-orange';
    return 'progress-green';
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stock Management</h1>
          <p className="page-subtitle">Monitor levels, perform direct stock count adjustments, and view audit history.</p>
        </div>
      </div>

      {/* Stock Summary Metrics */}
      <div className="metrics-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', marginBottom: '1.5rem' }}>
        <div className="metric-card">
          <div className="metric-icon-wrapper revenue-color">
            <ClipboardList size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Total Inventory Units</span>
            <span className="metric-value">{totalStockItems} pcs</span>
          </div>
        </div>

        <div className="metric-card">
          <div className={`metric-icon-wrapper ${lowStockItemsCount > 0 ? 'warning-color' : 'success-color'}`}>
            <AlertTriangle size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Low Stock Alerts</span>
            <span className="metric-value">{lowStockItemsCount} items</span>
          </div>
        </div>

        <div className="metric-card">
          <div className={`metric-icon-wrapper ${outOfStockCount > 0 ? 'danger-color' : 'success-color'}`}>
            <ShieldAlert size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Out of Stock Items</span>
            <span className="metric-value" style={{ color: outOfStockCount > 0 ? 'var(--danger)' : 'inherit' }}>
              {outOfStockCount} items
            </span>
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="stock-tabs-wrapper">
        <div className="tabs-container">
          <button 
            className={`tab-btn ${activeTab === 'inventory' ? 'active-tab' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            <ClipboardList size={16} />
            <span>Stock Status Check</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'logs' ? 'active-tab' : ''}`}
            onClick={() => setActiveTab('logs')}
          >
            <History size={16} />
            <span>Inventory Log History</span>
          </button>
        </div>

        {activeTab === 'inventory' && (
          <div className="search-box" style={{ maxWidth: '350px' }}>
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or SKU..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ width: '2.5rem', height: '2.5rem', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)' }}></div>
        </div>
      ) : activeTab === 'inventory' ? (
        /* Tab 1: Current Inventory levels */
        filteredItems.length === 0 ? (
          <div className="card text-center" style={{ padding: '4rem 2rem' }}>
            <h3>No Inventory Items Found</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>No results match your current search.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th style={{ width: '30%' }}>Product Name</th>
                  <th style={{ textAlign: 'center' }}>Safety Level</th>
                  <th style={{ width: '25%', textAlign: 'center' }}>Stock Capacity</th>
                  <th style={{ textAlign: 'center' }}>Current Stock</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <code style={{ background: 'var(--bg-primary)', padding: '0.25rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border-color)', fontSize: '0.8rem' }}>
                        {item.sku}
                      </code>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</td>
                    <td style={{ textAlign: 'center' }}>{item.minStock} pcs</td>
                    <td>
                      <div className="progress-bar-wrapper">
                        <div 
                          className={`progress-bar-fill ${getStockColorClass(item)}`}
                          style={{ width: `${getStockPercentage(item)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td style={{ textAlign: 'center', fontWeight: 'bold' }}>
                      <span style={{ 
                        color: item.stock === 0 ? 'var(--danger)' : 
                               item.stock <= item.minStock ? 'var(--warning)' : 
                               'var(--success)' 
                      }}>
                        {item.stock} pcs
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleOpenAdjust(item)}>
                          <Activity size={14} />
                          <span>Quick Adjust</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : (
        /* Tab 2: Stock Logs Audit History */
        logs.length === 0 ? (
          <div className="card text-center" style={{ padding: '4rem 2rem' }}>
            <History size={48} className="text-muted" style={{ marginBottom: '1rem', marginHorizontal: 'auto' }} />
            <h3>No Inventory Audit Logs</h3>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Stock changes will be logged here automatically.</p>
          </div>
        ) : (
          <div className="table-wrapper animate-slide-in">
            <table className="table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>SKU</th>
                  <th>Product Name</th>
                  <th style={{ textAlign: 'center' }}>Adjustment</th>
                  <th>Adjustment Type</th>
                  <th>Operator</th>
                  <th style={{ width: '25%' }}>Change Note / Reason</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontSize: '0.8rem' }}>{new Date(log.timestamp).toLocaleString()}</td>
                    <td><code>{getItemSku(log.itemId)}</code></td>
                    <td style={{ fontWeight: 500 }}>{getItemName(log.itemId)}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>
                      {log.quantity > 0 ? (
                        <span style={{ color: 'var(--success)' }}>+{log.quantity}</span>
                      ) : (
                        <span style={{ color: 'var(--danger)' }}>{log.quantity}</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${
                        log.type === 'sale' ? 'badge-success' : 
                        log.type === 'set' ? 'badge-info' : 
                        'badge-warning'
                      }`} style={{ textTransform: 'capitalize' }}>
                        {log.type === 'set' ? 'Initial' : log.type}
                      </span>
                    </td>
                    <td>{log.userName}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{log.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Quick Adjust Modal Popup */}
      {adjustModalOpen && (
        <div className="modal-overlay" onClick={handleCloseAdjust}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '450px' }}>
            <div className="modal-header">
              <h3>Quick Stock Adjustment</h3>
              <button className="btn-icon" onClick={handleCloseAdjust} style={{ border: 'none', background: 'transparent' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAdjustSubmit}>
              <div className="modal-body">
                {adjustError && (
                  <div className="error-alert" style={{ marginBottom: '1.25rem' }}>
                    <AlertTriangle size={18} />
                    <span>{adjustError}</span>
                  </div>
                )}

                <div style={{ background: 'var(--bg-primary)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>PRODUCT TO ADJUST</div>
                  <h4 style={{ margin: '0.25rem 0', fontWeight: 'bold' }}>{selectedItem?.name}</h4>
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    <span><strong>SKU:</strong> {selectedItem?.sku}</span>
                    <span>•</span>
                    <span><strong>Current Stock:</strong> {selectedItem?.stock} pcs</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Adjustment Mode</label>
                  <div className="adjust-mode-selector">
                    <button 
                      type="button"
                      className={`adjust-mode-btn mode-add ${adjustType === 'add' ? 'active-add' : ''}`}
                      onClick={() => setAdjustType('add')}
                    >
                      <ArrowUp size={16} />
                      <span>Add Stock (Supply In)</span>
                    </button>
                    <button 
                      type="button"
                      className={`adjust-mode-btn mode-sub ${adjustType === 'subtract' ? 'active-sub' : ''}`}
                      onClick={() => setAdjustType('subtract')}
                    >
                      <ArrowDown size={16} />
                      <span>Deduct Stock (Write-off)</span>
                    </button>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="adj-qty">Quantity <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input
                    id="adj-qty"
                    type="number"
                    min="1"
                    className="form-input"
                    placeholder="e.g. 10"
                    value={adjustQty}
                    onChange={(e) => setAdjustQty(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="adj-reason">Audit Reason / Note <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input
                    id="adj-reason"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Supplier shipment received, Damaged items found"
                    value={adjustNote}
                    onChange={(e) => setAdjustNote(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseAdjust}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                  {submitLoading ? <span className="spinner"></span> : 'Apply Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        /* Tab switcher bar */
        .stock-tabs-wrapper {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .tabs-container {
          display: flex;
          gap: 0.5rem;
        }

        .tab-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          font-weight: 600;
          font-size: 0.9rem;
          border-radius: var(--radius-sm);
          transition: all 0.2s ease;
        }

        .tab-btn:hover {
          color: var(--text-primary);
          background: var(--bg-surface-hover);
        }

        .active-tab {
          color: #ffffff;
          background: var(--primary);
        }

        /* Stock progress bars */
        .progress-bar-wrapper {
          width: 100%;
          height: 8px;
          background-color: var(--bg-primary);
          border-radius: 9999px;
          overflow: hidden;
          border: 1px solid var(--border-color);
        }

        .progress-bar-fill {
          height: 100%;
          border-radius: 9999px;
          transition: width 0.4s ease;
        }

        .progress-green { background-color: var(--success); }
        .progress-orange { background-color: var(--warning); }
        .progress-red { background-color: var(--danger); }

        .btn-sm {
          padding: 0.4rem 0.75rem;
          font-size: 0.8rem;
          border-radius: 6px;
        }

        /* Adjust Mode Buttons */
        .adjust-mode-selector {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
        }

        .adjust-mode-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.625rem;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          font-family: inherit;
          font-weight: 600;
          font-size: 0.825rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .adjust-mode-btn:hover {
          background: var(--bg-surface-hover);
          color: var(--text-primary);
        }

        .active-add {
          background-color: rgba(16, 185, 129, 0.15) !important;
          border-color: var(--success) !important;
          color: var(--success) !important;
        }

        .active-sub {
          background-color: rgba(239, 68, 68, 0.15) !important;
          border-color: var(--danger) !important;
          color: var(--danger) !important;
        }

        /* Badge color updates */
        .badge-info {
          background-color: rgba(99, 102, 241, 0.15);
          color: #818cf8;
        }

        .danger-color {
          background-color: rgba(239, 68, 68, 0.15);
          color: var(--danger);
        }
      `}</style>
    </div>
  );
};

export default StockPage;
