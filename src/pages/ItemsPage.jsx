import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Search, 
  Filter, 
  ArrowUpDown, 
  X, 
  AlertTriangle,
  Tag,
  Package
} from 'lucide-react';
import { mockApi } from '../services/mockApi';

const ItemsPage = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filtering & Sorting State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [stockFilter, setStockFilter] = useState('all'); // all, low, out
  const [sortBy, setSortBy] = useState('name'); // name, price, stock
  const [sortOrder, setSortOrder] = useState('asc'); // asc, desc

  // Modal Form State
  const [modalOpen, setModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null); // null for Add, item object for Edit
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [initialStock, setInitialStock] = useState('');
  const [minStock, setMinStock] = useState('');
  const [error, setError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Delete State
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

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

  const handleOpenModal = (item = null) => {
    setError('');
    if (categories.length === 0) {
      setError('Please create at least one category before adding items.');
    }
    
    if (item) {
      setCurrentItem(item);
      setName(item.name);
      setSku(item.sku);
      setCategoryId(item.categoryId);
      setCostPrice(item.costPrice.toString());
      setSellingPrice(item.sellingPrice.toString());
      setInitialStock(item.stock.toString());
      setMinStock(item.minStock.toString());
    } else {
      setCurrentItem(null);
      setName('');
      setSku('');
      setCategoryId(categories[0]?.id || '');
      setCostPrice('');
      setSellingPrice('');
      setInitialStock('0');
      setMinStock('5');
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    // Field Validation
    if (!name.trim()) return setError('Item name is required.');
    if (!sku.trim()) return setError('SKU/Barcode is required.');
    if (!categoryId) return setError('Please select a category.');
    if (parseFloat(costPrice) < 0 || isNaN(parseFloat(costPrice))) return setError('Cost Price must be a positive number.');
    if (parseFloat(sellingPrice) < 0 || isNaN(parseFloat(sellingPrice))) return setError('Selling Price must be a positive number.');
    if (parseFloat(sellingPrice) < parseFloat(costPrice)) {
      if (!window.confirm('Warning: The selling price is less than the cost price. Do you want to proceed?')) return;
    }

    const payload = {
      name,
      sku,
      categoryId,
      costPrice: parseFloat(costPrice),
      sellingPrice: parseFloat(sellingPrice),
      stock: parseInt(initialStock) || 0,
      minStock: parseInt(minStock) || 5
    };

    setSubmitLoading(true);
    try {
      if (currentItem) {
        // Edit Item
        await mockApi.updateItem(currentItem.id, payload);
      } else {
        // Add Item
        await mockApi.addItem(payload);
      }
      await fetchData();
      handleCloseModal();
    } catch (err) {
      setError(err.message || 'Error occurred while saving item.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleOpenDelete = (item) => {
    setItemToDelete(item);
    setDeleteConfirmOpen(true);
  };

  const handleCloseDelete = () => {
    setItemToDelete(null);
    setDeleteConfirmOpen(false);
    setDeleteError('');
  };

  const handleDelete = async () => {
    setDeleteError('');
    try {
      await mockApi.deleteItem(itemToDelete.id);
      await fetchData();
      handleCloseDelete();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete item.');
    }
  };

  const getCategoryName = (catId) => {
    const category = categories.find(c => c.id === catId);
    return category ? category.name : 'Unknown Category';
  };

  const toggleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  // 1. Search Query and Category Filters
  let processedItems = items.filter(item => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory ? item.categoryId === selectedCategory : true;
    
    let matchesStock = true;
    if (stockFilter === 'low') {
      matchesStock = item.stock <= item.minStock && item.stock > 0;
    } else if (stockFilter === 'out') {
      matchesStock = item.stock === 0;
    }

    return matchesSearch && matchesCategory && matchesStock;
  });

  // 2. Sorting items
  processedItems.sort((a, b) => {
    let comparison = 0;
    if (sortBy === 'name') {
      comparison = a.name.localeCompare(b.name);
    } else if (sortBy === 'price') {
      comparison = a.sellingPrice - b.sellingPrice;
    } else if (sortBy === 'stock') {
      comparison = a.stock - b.stock;
    } else if (sortBy === 'sku') {
      comparison = a.sku.localeCompare(b.sku);
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const getStockBadgeClass = (item) => {
    if (item.stock === 0) return 'badge-danger';
    if (item.stock <= item.minStock) return 'badge-warning';
    return 'badge-success';
  };

  const getStockStatusLabel = (item) => {
    if (item.stock === 0) return 'Out of Stock';
    if (item.stock <= item.minStock) return `Low Stock (${item.stock})`;
    return `In Stock (${item.stock})`;
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Items Catalog</h1>
          <p className="page-subtitle">Add, edit, search, and manage products in the central database.</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal(null)}>
          <Plus size={18} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Advanced Filters */}
      <div className="card filters-card" style={{ marginBottom: '1.5rem', padding: '1.25rem 1.5rem' }}>
        <div className="advanced-filters-grid">
          {/* Search bar */}
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search by Name or SKU..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>

          {/* Category Dropdown Filter */}
          <div className="filter-dropdown-wrapper">
            <Filter size={16} className="text-secondary" />
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          {/* Stock Level Selector Filter */}
          <div className="filter-dropdown-wrapper">
            <Package size={16} className="text-secondary" />
            <select 
              value={stockFilter} 
              onChange={(e) => setStockFilter(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Stock Statuses</option>
              <option value="low">Low Stock Status</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ width: '2.5rem', height: '2.5rem', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)' }}></div>
        </div>
      ) : processedItems.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <div style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>🛍️</div>
          <h3>No Products Found</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Try resetting your search query or filters.
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th onClick={() => toggleSort('sku')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    SKU <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => toggleSort('name')} style={{ cursor: 'pointer', width: '30%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    Product Name <ArrowUpDown size={12} />
                  </div>
                </th>
                <th>Category</th>
                <th>Cost Price</th>
                <th onClick={() => toggleSort('price')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    Selling Price <ArrowUpDown size={12} />
                  </div>
                </th>
                <th onClick={() => toggleSort('stock')} style={{ cursor: 'pointer', textAlign: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'center' }}>
                    Stock Level <ArrowUpDown size={12} />
                  </div>
                </th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {processedItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <code style={{ background: 'var(--bg-primary)', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', color: 'var(--text-primary)', border: '1px solid var(--border-color)' }}>
                      {item.sku}
                    </code>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{item.name}</div>
                  </td>
                  <td>
                    <span className="flex-gap-2">
                      <Tag size={12} className="text-muted" />
                      {getCategoryName(item.categoryId)}
                    </span>
                  </td>
                  <td>Rs. {item.costPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td style={{ fontWeight: 600, color: 'var(--primary)' }}>Rs. {item.sellingPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge ${getStockBadgeClass(item)}`}>
                      {getStockStatusLabel(item)}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button className="btn-icon" onClick={() => handleOpenModal(item)} title="Edit Item Details">
                        <Edit2 size={15} />
                      </button>
                      <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => handleOpenDelete(item)} title="Delete Item">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '550px' }}>
            <div className="modal-header">
              <h3>{currentItem ? 'Edit Product Properties' : 'Add New Product'}</h3>
              <button className="btn-icon" onClick={handleCloseModal} style={{ border: 'none', background: 'transparent' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {error && (
                  <div className="error-alert" style={{ marginBottom: '1.25rem' }}>
                    <AlertTriangle size={18} />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid-modal-two-cols">
                  <div className="form-group">
                    <label className="form-label" htmlFor="item-name">Product Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input
                      id="item-name"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Arabica Coffee Beans 250g"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="item-sku">SKU / Barcode SKU <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input
                      id="item-sku"
                      type="text"
                      className="form-input"
                      placeholder="e.g. BEV-004"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid-modal-two-cols">
                  <div className="form-group">
                    <label className="form-label" htmlFor="item-cat">Category <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <select
                      id="item-cat"
                      className="form-input"
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      required
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="item-min">Safety Stock Alert Threshold</label>
                    <input
                      id="item-min"
                      type="number"
                      className="form-input"
                      min="1"
                      placeholder="5"
                      value={minStock}
                      onChange={(e) => setMinStock(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid-modal-two-cols">
                  <div className="form-group">
                    <label className="form-label" htmlFor="item-cost">Cost Price (Rs.) <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input
                      id="item-cost"
                      type="number"
                      step="0.01"
                      min="0.00"
                      className="form-input"
                      placeholder="280.00"
                      value={costPrice}
                      onChange={(e) => setCostPrice(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="item-sell">Selling Price (Rs.) <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input
                      id="item-sell"
                      type="number"
                      step="0.01"
                      min="0.00"
                      className="form-input"
                      placeholder="320.00"
                      value={sellingPrice}
                      onChange={(e) => setSellingPrice(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* Initial stock field only available for NEW items to keep stock records consistent */}
                {!currentItem && (
                  <div className="form-group">
                    <label className="form-label" htmlFor="item-stock">Initial Stock Level</label>
                    <input
                      id="item-stock"
                      type="number"
                      min="0"
                      className="form-input"
                      value={initialStock}
                      onChange={(e) => setInitialStock(e.target.value)}
                    />
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                  {submitLoading ? <span className="spinner"></span> : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirmOpen && (
        <div className="modal-overlay" onClick={handleCloseDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 style={{ color: 'var(--danger)' }}>Delete Product</h3>
              <button className="btn-icon" onClick={handleCloseDelete} style={{ border: 'none', background: 'transparent' }}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {deleteError && (
                <div className="error-alert" style={{ marginBottom: '1.25rem' }}>
                  <AlertTriangle size={18} />
                  <span>{deleteError}</span>
                </div>
              )}
              <div className="text-center">
                <div style={{ fontSize: '3rem', color: 'var(--danger)', marginBottom: '0.75rem' }}>⚠️</div>
                <p>Are you sure you want to delete the product <strong>"{itemToDelete?.name}"</strong>?</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  This removes the item permanently and logs inventory deletions.
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseDelete}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete Product</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .advanced-filters-grid {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 1rem;
        }

        @media (max-width: 768px) {
          .advanced-filters-grid {
            grid-template-columns: 1fr;
          }
        }

        .filter-dropdown-wrapper {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border: 1px solid var(--border-color);
          background-color: var(--bg-primary);
          border-radius: var(--radius-sm);
          padding: 0 0.75rem;
        }

        .filter-select {
          border: none;
          background: transparent;
          color: var(--text-primary);
          width: 100%;
          font-family: var(--font-sans);
          font-size: 0.875rem;
          padding: 0.625rem 0;
          outline: none;
          cursor: pointer;
        }

        .filter-select option {
          background-color: var(--bg-secondary);
        }

        .grid-modal-two-cols {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        @media (max-width: 480px) {
          .grid-modal-two-cols {
            grid-template-columns: 1fr;
            gap: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default ItemsPage;
