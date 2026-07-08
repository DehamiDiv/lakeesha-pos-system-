import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Layers,
  Search,
  X,
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';
import { mockApi } from '../services/mockApi';

const CategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null); // null for Add, category object for Edit
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  // Delete confirm state
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const catsData = await mockApi.getCategories();
      const itemsData = await mockApi.getItems();
      setCategories(catsData);
      setItems(itemsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getProductCount = (categoryId) => {
    return items.filter(item => item.categoryId === categoryId).length;
  };

  const handleOpenModal = (cat = null) => {
    setError('');
    if (cat) {
      setCurrentCategory(cat);
      setName(cat.name);
      setDescription(cat.description || '');
    } else {
      setCurrentCategory(null);
      setName('');
      setDescription('');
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

    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    setSubmitLoading(true);
    try {
      if (currentCategory) {
        // Update
        await mockApi.updateCategory(currentCategory.id, { name, description });
      } else {
        // Add
        await mockApi.addCategory({ name, description });
      }
      // Refresh
      await fetchData();
      handleCloseModal();
    } catch (err) {
      setError(err.message || 'An error occurred while saving.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleOpenDelete = (cat) => {
    setDeleteError('');
    setCategoryToDelete(cat);
    setDeleteConfirmOpen(true);
  };

  const handleCloseDelete = () => {
    setCategoryToDelete(null);
    setDeleteConfirmOpen(false);
    setDeleteError('');
  };

  const handleDelete = async () => {
    setDeleteError('');
    try {
      await mockApi.deleteCategory(categoryToDelete.id);
      await fetchData();
      handleCloseDelete();
    } catch (err) {
      setDeleteError(err.message || 'Failed to delete category.');
    }
  };

  // Filter categories
  const filteredCategories = categories.filter(cat => 
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (cat.description && cat.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Category Management</h1>
          <p className="page-subtitle">Organize and group items into searchable classifications.</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal(null)}>
          <Plus size={18} />
          <span>Add New Category</span>
        </button>
      </div>

      {/* Filter and stats row */}
      <div className="card filters-card" style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem' }}>
        <div className="filter-wrapper">
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input 
              type="text" 
              placeholder="Search categories by name or description..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="categories-count-summary">
            <Layers size={16} className="text-secondary" />
            <span>Showing {filteredCategories.length} of {categories.length} categories</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div className="spinner" style={{ width: '2.5rem', height: '2.5rem', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)' }}></div>
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="card text-center" style={{ padding: '4rem 2rem' }}>
          <div style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>📂</div>
          <h3>No Categories Found</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem', fontSize: '0.9rem' }}>
            {searchQuery ? 'Try adjusting your search keywords.' : 'Get started by creating your first product category.'}
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '25%' }}>Category Name</th>
                <th style={{ width: '45%' }}>Description</th>
                <th style={{ width: '15%', textAlignment: 'center' }}>Linked Products</th>
                <th style={{ width: '15%', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((cat) => (
                <tr key={cat.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      <span style={{ color: 'var(--primary)' }}>#</span>
                      {cat.name}
                    </div>
                  </td>
                  <td>{cat.description || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No description provided</span>}</td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`badge ${getProductCount(cat.id) > 0 ? 'badge-success' : 'badge-warning'}`}>
                      {getProductCount(cat.id)} items
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <button className="btn-icon" onClick={() => handleOpenModal(cat)} title="Edit Category">
                        <Edit2 size={15} />
                      </button>
                      <button className="btn-icon" style={{ color: 'var(--danger)' }} onClick={() => handleOpenDelete(cat)} title="Delete Category">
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

      {/* Create/Edit Category Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{currentCategory ? 'Edit Category' : 'Create Category'}</h3>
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

                <div className="form-group">
                  <label className="form-label" htmlFor="cat-name">Category Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <input
                    id="cat-name"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Beverages, Beverages-Cold"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="cat-desc">Description</label>
                  <textarea
                    id="cat-desc"
                    className="form-input"
                    rows="3"
                    placeholder="Provide a brief description of items in this category..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    style={{ resize: 'vertical', fontFamily: 'inherit' }}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                  {submitLoading ? <span className="spinner"></span> : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmOpen && (
        <div className="modal-overlay" onClick={handleCloseDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h3 style={{ color: 'var(--danger)' }}>Delete Category</h3>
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
              <div className="text-center" style={{ marginBottom: '1rem' }}>
                <div style={{ fontSize: '3rem', color: 'var(--danger)', marginBottom: '0.75rem' }}>⚠️</div>
                <p>Are you sure you want to delete the category <strong>"{categoryToDelete?.name}"</strong>?</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={handleCloseDelete}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .filters-card {
          border-radius: var(--radius-sm);
        }

        .filter-wrapper {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .search-box {
          position: relative;
          display: flex;
          align-items: center;
          flex: 1;
          max-width: 500px;
          min-width: 250px;
        }

        .search-icon {
          position: absolute;
          left: 0.875rem;
          color: var(--text-muted);
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding: 0.625rem 0.875rem 0.625rem 2.5rem;
          font-size: 0.875rem;
          font-family: var(--font-sans);
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
          color: var(--text-primary);
          outline: none;
        }

        .search-input:focus {
          border-color: var(--border-active);
        }

        .categories-count-summary {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }
      `}</style>
    </div>
  );
};

export default CategoriesPage;
