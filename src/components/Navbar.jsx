import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Layers, 
  Box, 
  ClipboardList, 
  LogOut, 
  Menu, 
  X,
  Sun,
  Moon,
  User
} from 'lucide-react';
import { mockApi } from '../services/mockApi';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = mockApi.getCurrentUser();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    mockApi.logout();
    navigate('/login');
  };

  if (!currentUser) return null;

  const isAdmin = currentUser.role === 'admin';

  // Navigation Links based on roles
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'cashier'] },
    { path: '/pos', label: 'Point of Sale', icon: ShoppingBag, roles: ['admin', 'cashier'] },
    { path: '/categories', label: 'Categories', icon: Layers, roles: ['admin'] },
    { path: '/items', label: 'Items Catalog', icon: Box, roles: ['admin'] },
    { path: '/stock', label: 'Stock Control', icon: ClipboardList, roles: ['admin', 'cashier'] },
  ];

  const allowedNavItems = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <>
      {/* Mobile top header bar */}
      <div className="mobile-header">
        <div className="logo-section">
          <span className="logo-icon">🛒</span>
          <span className="logo-text">Lakeesha POS</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button onClick={toggleTheme} className="theme-toggle-btn" aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button onClick={() => setIsOpen(!isOpen)} className="mobile-menu-btn" aria-label="Toggle menu">
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="logo-section">
            <span className="logo-icon">🛒</span>
            <span className="logo-text">Lakeesha POS</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {allowedNavItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink 
                key={item.path} 
                to={item.path}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={20} className="nav-icon" />
                <span className="nav-label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          {/* Theme switcher */}
          <button onClick={toggleTheme} className="theme-switcher">
            {theme === 'dark' ? (
              <>
                <Sun size={18} />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon size={18} />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          {/* User info & Logout */}
          <div className="user-profile">
            <div className="user-avatar">
              <User size={18} />
            </div>
            <div className="user-details">
              <div className="user-name">{currentUser.name}</div>
              <div className="user-role">{currentUser.role.toUpperCase()}</div>
            </div>
          </div>

          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Styles local to Navbar */}
      <style>{`
        /* Sidebar layout styling */
        .sidebar {
          width: var(--sidebar-width);
          background-color: var(--bg-secondary);
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          height: 100vh;
          position: sticky;
          top: 0;
          left: 0;
          z-index: 100;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .sidebar-brand {
          height: var(--header-height);
          display: flex;
          align-items: center;
          padding: 0 1.5rem;
          border-bottom: 1px solid var(--border-color);
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .logo-icon {
          font-size: 1.5rem;
          background: linear-gradient(135deg, #ce122b, #ffcb05);
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-sm);
          color: #ffffff;
          box-shadow: 0 4px 10px rgba(206, 18, 43, 0.3);
        }

        .logo-text {
          font-size: 1.25rem;
          font-weight: 700;
          letter-spacing: -0.03em;
          background: linear-gradient(to right, var(--text-primary), #ce122b);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .sidebar-nav {
          flex: 1;
          padding: 1.5rem 0.75rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.925rem;
          transition: all 0.2s ease;
        }

        .nav-link:hover {
          color: var(--text-primary);
          background-color: var(--bg-surface-hover);
        }

        .nav-link.active {
          color: #ffffff;
          background: linear-gradient(to right, var(--primary), var(--primary-hover));
          box-shadow: var(--primary-glow) 0 4px 12px;
        }

        .nav-icon {
          flex-shrink: 0;
        }

        .sidebar-footer {
          padding: 1rem 0.75rem;
          border-top: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .theme-switcher {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
          background: transparent;
          cursor: pointer;
          font-weight: 500;
          font-size: 0.925rem;
          font-family: inherit;
        }

        .theme-switcher:hover {
          background-color: var(--bg-surface-hover);
          color: var(--text-primary);
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem 1rem;
          background-color: var(--bg-primary);
          border-radius: var(--radius-sm);
          border: 1px solid var(--border-color);
        }

        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--bg-surface-hover);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
        }

        .user-details {
          flex: 1;
          overflow: hidden;
        }

        .user-name {
          font-size: 0.825rem;
          font-weight: 600;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-role {
          font-size: 0.675rem;
          color: var(--primary);
          font-weight: 700;
          letter-spacing: 0.05em;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-sm);
          color: var(--danger);
          border: none;
          background: transparent;
          cursor: pointer;
          font-weight: 600;
          font-size: 0.925rem;
          text-align: left;
        }

        .logout-btn:hover {
          background-color: var(--danger-glow);
        }

        .mobile-header {
          display: none;
        }

        /* Responsiveness for Sidebar */
        @media (max-width: 768px) {
          .mobile-header {
            display: flex;
            height: var(--header-height);
            background-color: var(--bg-secondary);
            border-bottom: 1px solid var(--border-color);
            align-items: center;
            justify-content: space-between;
            padding: 0 1rem;
            position: sticky;
            top: 0;
            z-index: 101;
            width: 100vw;
          }

          .sidebar {
            position: fixed;
            top: var(--header-height);
            left: 0;
            bottom: 0;
            height: calc(100vh - var(--header-height));
            width: 260px;
            transform: translateX(-100%);
            border-right: 1px solid var(--border-color);
          }

          .sidebar-open {
            transform: translateX(0);
          }

          .sidebar-brand {
            display: none;
          }

          .mobile-menu-btn, .theme-toggle-btn {
            background: var(--bg-surface);
            border: 1px solid var(--border-color);
            color: var(--text-secondary);
            padding: 0.375rem;
            border-radius: var(--radius-sm);
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          
          .mobile-menu-btn:hover, .theme-toggle-btn:hover {
            color: var(--text-primary);
            background: var(--bg-surface-hover);
          }
        }
      `}</style>
    </>
  );
};

export default Navbar;
