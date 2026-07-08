import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  Receipt, 
  AlertTriangle, 
  Package, 
  ArrowUpRight, 
  Eye, 
  ShoppingBag,
  Clock,
  User,
  CreditCard,
  X
} from 'lucide-react';
import { mockApi } from '../services/mockApi';
import { Link } from 'react-router-dom';

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTx, setSelectedTx] = useState(null);
  const currentUser = mockApi.getCurrentUser();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const data = await mockApi.getDashboardStats();
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="spinner" style={{ width: '2.5rem', height: '2.5rem', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)' }}></div>
      </div>
    );
  }

  const isAdmin = currentUser.role === 'admin';

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle">Welcome back, {currentUser.name}. Here is a summary of today's retail activity.</p>
        </div>
        <Link to="/pos" className="btn btn-primary">
          <ShoppingBag size={18} />
          <span>Launch POS Terminal</span>
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="metrics-grid">
        {isAdmin && (
          <>
            <div className="metric-card">
              <div className="metric-icon-wrapper revenue-color">
                <DollarSign size={24} />
              </div>
              <div className="metric-info">
                <span className="metric-label">Total Revenue</span>
                <span className="metric-value">Rs. {stats.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon-wrapper profit-color">
                <TrendingUp size={24} />
              </div>
              <div className="metric-info">
                <span className="metric-label">Gross Profit</span>
                <span className="metric-value">Rs. {stats.totalProfit.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
              </div>
            </div>
          </>
        )}

        <div className="metric-card">
          <div className="metric-icon-wrapper sales-color">
            <Receipt size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Total Transactions</span>
            <span className="metric-value">{stats.transactionCount}</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-wrapper items-color">
            <Package size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Catalog Items</span>
            <span className="metric-value">{stats.itemCount}</span>
          </div>
        </div>

        <Link to="/stock" className="metric-card hover-card" style={{ textDecoration: 'none' }}>
          <div className={`metric-icon-wrapper ${stats.lowStockCount > 0 ? 'warning-color animate-pulse' : 'success-color'}`}>
            <AlertTriangle size={24} />
          </div>
          <div className="metric-info">
            <span className="metric-label">Low/Out of Stock</span>
            <span className="metric-value">{stats.lowStockCount} items</span>
          </div>
        </Link>
      </div>

      {/* Lists Section */}
      <div className="dashboard-lists-layout">
        {/* Left Column: Top Selling Items */}
        <div className="card">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <TrendingUp size={20} className="text-primary" />
            <span>Top Selling Products</span>
          </h2>
          {stats.topSellingItems.length === 0 ? (
            <div className="empty-state">No sales recorded yet.</div>
          ) : (
            <div className="top-items-list">
              {stats.topSellingItems.map((item, idx) => (
                <div key={idx} className="top-item-row">
                  <div className="top-item-rank">{idx + 1}</div>
                  <div className="top-item-details">
                    <span className="top-item-name">{item.name}</span>
                    <span className="top-item-sub">{item.quantity} units sold</span>
                  </div>
                  <div className="top-item-amount">Rs. {item.salesVal.toLocaleString(undefined, {minimumFractionDigits: 2})}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Recent Sales */}
        <div className="card">
          <h2 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={20} className="text-primary" />
            <span>Recent Sales Logs</span>
          </h2>
          {stats.recentSales.length === 0 ? (
            <div className="empty-state">No transactions created yet.</div>
          ) : (
            <div className="recent-sales-list">
              {stats.recentSales.map((tx) => (
                <div key={tx.id} className="recent-sale-row">
                  <div className="recent-sale-left">
                    <span className="recent-sale-id">{tx.id}</span>
                    <div className="recent-sale-meta">
                      <span className="flex-gap-05"><User size={12} /> {tx.cashierName}</span>
                      <span className="separator">•</span>
                      <span className="flex-gap-05"><CreditCard size={12} /> {tx.paymentMethod}</span>
                    </div>
                  </div>
                  <div className="recent-sale-right">
                    <span className="recent-sale-total">Rs. {tx.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    <button onClick={() => setSelectedTx(tx)} className="btn-icon" title="View Receipt">
                      <Eye size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Receipt Modal */}
      {selectedTx && (
        <div className="modal-overlay" onClick={() => setSelectedTx(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3>Sales Invoice</h3>
              <button onClick={() => setSelectedTx(null)} className="btn-icon" style={{ border: 'none', background: 'transparent' }}>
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
                <p><strong>Invoice ID:</strong> {selectedTx.id}</p>
                <p><strong>Date:</strong> {new Date(selectedTx.timestamp).toLocaleString()}</p>
                <p><strong>Cashier:</strong> {selectedTx.cashierName}</p>
                <p><strong>Method:</strong> {selectedTx.paymentMethod}</p>
                <div className="receipt-divider"></div>
                
                {selectedTx.items.map((item, idx) => (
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
                  <span>Rs. {selectedTx.subtotal.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                {selectedTx.discount > 0 && (
                  <div className="receipt-item" style={{ color: 'red' }}>
                    <span>Discount:</span>
                    <span>-Rs. {selectedTx.discount.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                )}
                <div className="receipt-item">
                  <span>Tax (8%):</span>
                  <span>Rs. {selectedTx.tax.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                <div className="receipt-divider"></div>
                <div className="receipt-total-row">
                  <span>TOTAL:</span>
                  <span>Rs. {selectedTx.total.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                </div>
                <div className="receipt-footer">
                  <p>Thank You For Your Business!</p>
                  <p>Software Powered by Lakeesha Super Center</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedTx(null)}>Close</button>
              <button className="btn btn-primary" onClick={() => window.print()}>Print Receipt</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .metric-card {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1.25rem;
          box-shadow: var(--shadow-sm);
        }

        .hover-card {
          transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .hover-card:hover {
          transform: translateY(-2px);
          border-color: var(--warning);
          box-shadow: var(--shadow-md), rgba(245, 158, 11, 0.08) 0 4px 20px;
        }

        .metric-icon-wrapper {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* Color schemes for metric icon cards */
        .revenue-color { background-color: rgba(99, 102, 241, 0.15); color: #818cf8; }
        .profit-color { background-color: rgba(16, 185, 129, 0.15); color: #34d399; }
        .sales-color { background-color: rgba(167, 139, 250, 0.15); color: #c084fc; }
        .items-color { background-color: rgba(244, 63, 94, 0.15); color: #fb7185; }
        .warning-color { background-color: rgba(245, 158, 11, 0.15); color: #fbbf24; }
        .success-color { background-color: rgba(16, 185, 129, 0.15); color: #34d399; }

        .animate-pulse {
          animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .5; }
        }

        .metric-info {
          display: flex;
          flex-direction: column;
        }

        .metric-label {
          font-size: 0.8rem;
          color: var(--text-secondary);
          font-weight: 500;
          text-transform: uppercase;
          letter-spacing: 0.025em;
        }

        .metric-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-top: 0.25rem;
        }

        /* Layout structure for tables/lists */
        .dashboard-lists-layout {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 1.5rem;
        }

        @media (max-width: 1024px) {
          .dashboard-lists-layout {
            grid-template-columns: 1fr;
          }
        }

        .empty-state {
          padding: 3rem;
          text-align: center;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        /* Top items list styling */
        .top-items-list {
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }

        .top-item-row {
          display: flex;
          align-items: center;
          padding: 0.75rem 1rem;
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
        }

        .top-item-rank {
          font-size: 0.875rem;
          font-weight: 700;
          background: var(--bg-surface-hover);
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          margin-right: 1rem;
        }

        .top-item-details {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .top-item-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .top-item-sub {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 0.125rem;
        }

        .top-item-amount {
          font-size: 0.925rem;
          font-weight: 700;
          color: var(--success);
        }

        /* Recent sales lists */
        .recent-sales-list {
          display: flex;
          flex-direction: column;
          gap: 0.875rem;
        }

        .recent-sale-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem 1rem;
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
        }

        .recent-sale-left {
          display: flex;
          flex-direction: column;
        }

        .recent-sale-id {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .recent-sale-meta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 0.25rem;
        }

        .flex-gap-05 {
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        .separator {
          color: var(--border-color);
        }

        .recent-sale-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .recent-sale-total {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
};

export default DashboardPage;
