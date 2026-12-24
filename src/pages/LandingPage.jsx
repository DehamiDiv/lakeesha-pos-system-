import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Store, 
  Clock, 
  Phone, 
  MapPin, 
  Check, 
  ChevronRight, 
  ShieldCheck, 
  ShoppingBag,
  Menu,
  X,
  ArrowRight,
  TrendingUp,
  Tag,
  BadgeAlert,
  Percent
} from 'lucide-react';
import { mockApi } from '../services/mockApi';

const LandingPage = () => {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    fetchLiveStock();
    
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchLiveStock = async () => {
    try {
      const itemsData = await mockApi.getItems();
      const catsData = await mockApi.getCategories();
      // Show top 4 items in the catalog as landing hot deals
      setItems(itemsData.slice(0, 4));
      setCategories(catsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryName = (catId) => {
    const cat = categories.find(c => c.id === catId);
    return cat ? cat.name : 'Grocery';
  };

  return (
    <div className="landing-wrapper">
      {/* HEADER NAVBAR */}
      <header className={`landing-header ${isScrolled ? 'header-scrolled' : ''}`}>
        <div className="landing-container flex-between">
          <div className="landing-logo-block">
            <img src="/logo.png" alt="Lakeesha Super Center" className="landing-logo-img" />
            <div className="landing-brand-text">
              <span className="landing-store-title">LAKEESHA</span>
              <span className="landing-store-subtitle">SUPER CENTER</span>
            </div>
          </div>
          
          {/* Desktop Nav */}
          <nav className="landing-nav-links">
            <a href="#about" className="landing-nav-link">About Us</a>
            <a href="#deals" className="landing-nav-link">Hot Deals</a>
            <a href="#info" className="landing-nav-link">Contact</a>
            <Link to="/login" className="btn btn-primary staff-login-btn">
              <ShieldCheck size={16} />
              <span>Staff Portal</span>
            </Link>
          </nav>

          {/* Mobile Hamburguer Toggle */}
          <button 
            className="landing-mobile-toggle" 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Dropdown Menu */}
      <div className={`landing-mobile-menu-drawer ${mobileMenuOpen ? 'drawer-active' : ''}`}>
        <a href="#about" onClick={() => setMobileMenuOpen(false)}>About Us</a>
        <a href="#deals" onClick={() => setMobileMenuOpen(false)}>Hot Deals</a>
        <a href="#info" onClick={() => setMobileMenuOpen(false)}>Contact Details</a>
        <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="btn btn-primary staff-login-btn" style={{ margin: '1.5rem 2rem 0' }}>
          <ShieldCheck size={16} />
          <span>Staff Portal</span>
        </Link>
      </div>

      {/* HERO SECTION */}
      <section className="landing-hero-section">
        <div className="hero-overlay-blobs">
          <div className="hero-blob h-blob-1"></div>
          <div className="hero-blob h-blob-2"></div>
        </div>
        
        <div className="landing-container hero-grid">
          <div className="hero-text-content animate-slide-in">
            <span className="hero-tag">
              <span className="sparkle">⭐</span>
              Elpitiya's Premium Grocery Choice
            </span>
            <h1 className="hero-headline">
              Fresh Groceries, <br />
              <span className="gradient-highlight">Everyday Low Prices.</span>
            </h1>
            <p className="hero-paragraph">
              Welcome to Lakeesha Super Center! We provide premium farm-fresh produce, everyday dry rations, household cleaners, and dairy essentials at local wholesale prices. Friendly staff, fully stocked shelves.
            </p>
            <div className="hero-cta-row">
              <a href="#deals" className="btn btn-primary hero-btn">
                <span>Shop Hot Deals</span>
                <ArrowRight size={16} className="btn-arrow" />
              </a>
              <a href="#info" className="btn btn-secondary hero-btn-sec">
                <span>View Location</span>
              </a>
            </div>
          </div>
          
          <div className="hero-image-showcase animate-scale-up">
            <div className="showcase-card">
              <div className="showcase-glow"></div>
              
              <div className="showcase-badge float-item-1">
                <div className="badge-icon-yellow">🌱</div>
                <div>
                  <strong>Fresh Produce</strong>
                  <small>Daily Shipments</small>
                </div>
              </div>
              
              <div className="showcase-badge float-item-2">
                <div className="badge-icon-red">🏷️</div>
                <div>
                  <strong>Daily Discounts</strong>
                  <small>Unbeatable Rates</small>
                </div>
              </div>

              <div className="showcase-image-holder">
                <Store size={100} className="showcase-icon" />
              </div>
              
              <div className="showcase-stats">
                <div className="showcase-stat-item">
                  <span className="showcase-num">100%</span>
                  <span className="showcase-label">Sourced Fresh</span>
                </div>
                <div className="showcase-divider"></div>
                <div className="showcase-stat-item">
                  <span className="showcase-num">LKR</span>
                  <span className="showcase-label">Local Pricing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROMOTIONS / VALUE PROPOSITION */}
      <section id="about" className="landing-values-section">
        <div className="landing-container">
          <div className="section-header-center">
            <h2 className="section-title">Our Supermarket Standards</h2>
            <p className="section-subtitle">Delivering wholesale value with premium customer convenience in Elpitiya.</p>
          </div>
          
          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon-circle red-glow-bg">🌾</div>
              <h3>Dry Rations & Spices</h3>
              <p>Wide selection of Sri Lankan grains, spices (sillara badu), sugar, and red rice varieties sourced from local farmers.</p>
            </div>
            <div className="value-card">
              <div className="value-icon-circle yellow-glow-bg">🥛</div>
              <h3>Dairy & Refrigerated</h3>
              <p>Chilled butter, local cheeses, milk powder boxes, and yogurts stored under constant temperature controls.</p>
            </div>
            <div className="value-card">
              <div className="value-icon-circle red-glow-bg">🧼</div>
              <h3>Household Essentials</h3>
              <p>Soaps, washing detergents, personal care products, cosmetics, and school supplies at low prices.</p>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE DEALS (LINKED TO INVENTORY) */}
      <section id="deals" className="landing-deals-section">
        <div className="landing-container">
          <div className="flex-between section-header-split">
            <div>
              <h2 className="section-title">Fresh Grocery Catalog</h2>
              <p className="section-subtitle">Real-time stock values and pricing fetched directly from our catalog database.</p>
            </div>
            <span className="live-pill">
              <span className="live-dot animate-pulse-dot"></span>
              Live Store Inventory
            </span>
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
              <div className="spinner" style={{ width: '2.5rem', height: '2.5rem', border: '3px solid var(--border-color)', borderTopColor: 'var(--primary)' }}></div>
            </div>
          ) : (
            <div className="deals-grid">
              {items.map(item => {
                const isOutOfStock = item.stock === 0;
                const isLowStock = item.stock > 0 && item.stock <= item.minStock;
                
                return (
                  <div key={item.id} className="deal-card">
                    <div className="deal-badge-category">
                      <Tag size={12} className="cat-icon" />
                      <span>{getCategoryName(item.categoryId)}</span>
                    </div>
                    <div className="deal-content">
                      <h3 className="deal-name">{item.name}</h3>
                      <span className="deal-sku">SKU Code: {item.sku}</span>
                      
                      <div className="deal-footer">
                        <div className="deal-price-block">
                          <span className="deal-currency">Rs.</span>
                          <span className="deal-price">{item.sellingPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                        </div>
                        <span className={`badge ${isOutOfStock ? 'badge-danger' : isLowStock ? 'badge-warning' : 'badge-success'}`}>
                          {isOutOfStock ? 'Out of Stock' : isLowStock ? 'Limited Stock' : 'In Stock'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* STORE INFO & LOCATION */}
      <section id="info" className="landing-info-section">
        <div className="landing-container info-layout">
          <div className="info-text-card">
            <h2 className="info-card-headline">Visit Our Store Today</h2>
            <p className="info-card-para">We are located conveniently in Elpitiya. Pay us a visit or call our helpline for customer inquiries.</p>
            
            <div className="info-details-list">
              <div className="info-detail-item">
                <div className="info-icon-wrapper">
                  <MapPin className="info-detail-icon" />
                </div>
                <div>
                  <h4>Store Address</h4>
                  <p>Pituwala Road, Elpitiya</p>
                </div>
              </div>

              <div className="info-detail-item">
                <div className="info-icon-wrapper">
                  <Clock className="info-detail-icon" />
                </div>
                <div>
                  <h4>Operating Hours</h4>
                  <p>Open Daily: 7:00 AM – 10:00 PM</p>
                </div>
              </div>

              <div className="info-detail-item">
                <div className="info-icon-wrapper">
                  <Phone className="info-detail-icon" />
                </div>
                <div>
                  <h4>Customer Hotline</h4>
                  <p>+94 91 229 1234</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="info-map-card">
            <div className="simulated-map">
              <div className="map-grid-overlay"></div>
              <div className="map-pin-pulse">
                <MapPin size={32} className="map-marker-icon" />
                <span className="pulse-ring"></span>
              </div>
              <div className="map-label-tag">
                <strong>Lakeesha Super Center</strong>
                <span>Pituwala Road, Elpitiya</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="landing-container footer-bottom">
          <p>© {new Date().getFullYear()} Lakeesha Super Center. All rights reserved.</p>
          <div className="footer-links">
            <a href="#about">About</a>
            <a href="#deals">Deals</a>
            <Link to="/login">Merchant Portal</Link>
          </div>
        </div>
      </footer>

      <style>{`
        .landing-wrapper {
          min-height: 100vh;
          width: 100vw;
          background-color: var(--bg-primary);
          color: var(--text-primary);
          overflow-x: hidden;
          font-family: var(--font-sans);
        }

        .landing-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          width: 100%;
        }

        /* HEADER NAVBAR (Glassmorphic) */
        .landing-header {
          background-color: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border-color);
          position: sticky;
          top: 0;
          z-index: 1000;
          height: 80px;
          display: flex;
          align-items: center;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }

        [data-theme='dark'] .landing-header {
          background-color: rgba(18, 14, 14, 0.85);
        }

        .header-scrolled {
          height: 70px;
          box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.08);
          border-bottom: 1px solid rgba(0, 0, 0, 0.06);
        }

        .landing-logo-block {
          display: flex;
          align-items: center;
          gap: 0.875rem;
        }

        .landing-logo-img {
          height: 50px;
          width: auto;
          border-radius: var(--radius-sm);
          box-shadow: var(--shadow-sm);
          transition: transform 0.3s;
        }

        .landing-logo-block:hover .landing-logo-img {
          transform: scale(1.05);
        }

        .landing-brand-text {
          display: flex;
          flex-direction: column;
          line-height: 1.15;
        }

        .landing-store-title {
          font-size: 1.35rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          color: var(--primary);
        }

        .landing-store-subtitle {
          font-size: 0.675rem;
          font-weight: 700;
          letter-spacing: 0.15em;
          color: var(--text-secondary);
        }

        .landing-nav-links {
          display: flex;
          align-items: center;
          gap: 2rem;
        }

        .landing-nav-link {
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 600;
          font-size: 0.95rem;
          position: relative;
          padding: 0.25rem 0;
          transition: color 0.25s ease;
        }

        /* Hover slide underlines */
        .landing-nav-link::after {
          content: '';
          position: absolute;
          width: 100%;
          transform: scaleX(0);
          height: 2px;
          bottom: 0;
          left: 0;
          background-color: var(--primary);
          transform-origin: bottom right;
          transition: transform 0.25s ease-out;
        }

        .landing-nav-link:hover::after {
          transform: scaleX(1);
          transform-origin: bottom left;
        }

        .landing-nav-link:hover {
          color: var(--primary);
        }

        .staff-login-btn {
          box-shadow: 0 4px 14px var(--primary-glow);
          border: 1px solid transparent;
        }

        .staff-login-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px var(--primary-glow);
        }

        .landing-mobile-toggle {
          display: none;
          background: var(--bg-surface);
          border: 1px solid var(--border-color);
          color: var(--text-secondary);
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          cursor: pointer;
        }

        .landing-mobile-toggle:hover {
          color: var(--text-primary);
          background: var(--bg-surface-hover);
        }

        /* Mobile drawer overlay menu */
        .landing-mobile-menu-drawer {
          position: fixed;
          top: 80px;
          left: 0;
          right: 0;
          background-color: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          padding: 1.5rem 0;
          z-index: 999;
          transform: translateY(-150%);
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: var(--shadow-lg);
        }

        .drawer-active {
          transform: translateY(0);
        }

        .landing-mobile-menu-drawer a {
          padding: 0.875rem 2rem;
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 600;
          font-size: 1.05rem;
          border-bottom: 1px solid rgba(0, 0, 0, 0.03);
        }

        [data-theme='dark'] .landing-mobile-menu-drawer a {
          border-bottom: 1px solid rgba(255, 255, 255, 0.03);
        }

        .landing-mobile-menu-drawer a:hover {
          color: var(--primary);
          background-color: var(--bg-surface);
        }

        /* HERO SECTION */
        .landing-hero-section {
          padding: 7rem 0;
          position: relative;
          background: radial-gradient(circle at 80% 20%, rgba(206, 18, 43, 0.05) 0%, transparent 60%);
          border-bottom: 1px solid var(--border-color);
          overflow: hidden;
        }

        .hero-overlay-blobs {
          position: absolute;
          width: 100%;
          height: 100%;
          top: 0;
          left: 0;
          pointer-events: none;
          z-index: 0;
        }

        .hero-blob {
          position: absolute;
          border-radius: 50%;
          filter: blur(110px);
          opacity: 0.08;
        }

        .h-blob-1 {
          width: 320px;
          height: 320px;
          background: #ce122b;
          top: 10%;
          left: -60px;
        }

        .h-blob-2 {
          width: 450px;
          height: 450px;
          background: #ffcb05;
          bottom: 10%;
          right: -100px;
        }

        .hero-grid {
          display: grid;
          grid-template-columns: 1.25fr 1fr;
          gap: 4rem;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .hero-text-content {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .hero-tag {
          background-color: rgba(206, 18, 43, 0.08);
          color: var(--primary);
          font-weight: 700;
          font-size: 0.775rem;
          padding: 0.45rem 1rem;
          border-radius: 9999px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 1.5rem;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          box-shadow: 0 2px 5px rgba(206, 18, 43, 0.05);
        }

        .sparkle {
          font-size: 0.9rem;
        }

        .hero-headline {
          font-size: 3.5rem;
          font-weight: 900;
          line-height: 1.1;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          margin-bottom: 1.5rem;
        }

        .gradient-highlight {
          background: linear-gradient(135deg, var(--primary) 30%, #eab308 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-paragraph {
          font-size: 1.1rem;
          line-height: 1.65;
          color: var(--text-secondary);
          margin-bottom: 2.25rem;
        }

        .hero-cta-row {
          display: flex;
          gap: 1rem;
        }

        .hero-btn {
          padding: 0.8rem 1.75rem;
          font-size: 0.95rem;
          box-shadow: 0 4px 15px var(--primary-glow);
        }

        .hero-btn-sec {
          padding: 0.8rem 1.75rem;
          font-size: 0.95rem;
          border: 1px solid var(--border-color);
          background-color: var(--bg-secondary);
          color: var(--text-primary);
          text-decoration: none;
          border-radius: var(--radius-sm);
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          transition: all 0.2s;
        }

        .hero-btn-sec:hover {
          background-color: var(--bg-surface-hover);
          transform: translateY(-1px);
        }

        .btn-arrow {
          transition: transform 0.2s ease;
        }

        .hero-btn:hover .btn-arrow {
          transform: translateX(4px);
        }

        /* Showcase graphic with floating badges */
        .hero-image-showcase {
          display: flex;
          justify-content: center;
          position: relative;
        }

        .showcase-card {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 2.5rem;
          width: 100%;
          max-width: 380px;
          position: relative;
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .showcase-glow {
          position: absolute;
          width: 90%;
          height: 90%;
          background: radial-gradient(circle, rgba(206, 18, 43, 0.12) 0%, transparent 70%);
          top: 5%;
          z-index: 0;
          pointer-events: none;
        }

        /* Floating Badges */
        .showcase-badge {
          position: absolute;
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(8px);
          border: 1px solid rgba(0, 0, 0, 0.05);
          border-radius: var(--radius-md);
          padding: 0.625rem 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          box-shadow: var(--shadow-md);
          z-index: 10;
        }

        [data-theme='dark'] .showcase-badge {
          background: rgba(30, 24, 24, 0.85);
          border-color: rgba(255, 255, 255, 0.05);
        }

        .float-item-1 {
          top: 15%;
          left: -40px;
          animation: floatSlow 4s ease-in-out infinite;
        }

        .float-item-2 {
          bottom: 25%;
          right: -40px;
          animation: floatSlow 4s ease-in-out infinite 2s;
        }

        .badge-icon-yellow {
          background-color: rgba(255, 203, 5, 0.15);
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.15rem;
        }

        .badge-icon-red {
          background-color: rgba(206, 18, 43, 0.08);
          width: 36px;
          height: 36px;
          border-radius: var(--radius-sm);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.15rem;
        }

        .showcase-badge strong {
          font-size: 0.8rem;
          font-weight: 700;
          color: var(--text-primary);
          display: block;
        }

        .showcase-badge small {
          font-size: 0.675rem;
          color: var(--text-secondary);
          display: block;
        }

        .showcase-image-holder {
          width: 170px;
          height: 170px;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(206, 18, 43, 0.08), rgba(255, 203, 5, 0.08));
          border: 2px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--primary);
          position: relative;
          z-index: 1;
          margin-bottom: 2.25rem;
          box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.03);
        }

        .showcase-icon {
          filter: drop-shadow(0 4px 15px rgba(206, 18, 43, 0.25));
        }

        .showcase-stats {
          display: flex;
          width: 100%;
          justify-content: space-around;
          position: relative;
          z-index: 1;
        }

        .showcase-stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .showcase-num {
          font-size: 1.65rem;
          font-weight: 900;
          color: var(--text-primary);
          letter-spacing: -0.02em;
        }

        .showcase-label {
          font-size: 0.775rem;
          color: var(--text-secondary);
          font-weight: 600;
          margin-top: 0.25rem;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .showcase-divider {
          width: 1px;
          background-color: var(--border-color);
        }

        @keyframes floatSlow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        /* VALUES SECTION */
        .landing-values-section {
          padding: 6rem 0;
          background-color: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
        }

        .section-header-center {
          text-align: center;
          max-width: 600px;
          margin: 0 auto 4rem;
        }

        .section-title {
          font-size: 2.25rem;
          font-weight: 900;
          letter-spacing: -0.03em;
          color: var(--text-primary);
        }

        .section-subtitle {
          font-size: 1rem;
          color: var(--text-secondary);
          margin-top: 0.5rem;
        }

        .values-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
        }

        .value-card {
          background-color: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 2.5rem 2rem;
          text-align: center;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: var(--shadow-sm);
        }

        .value-card:hover {
          transform: translateY(-4px);
          border-color: var(--primary);
          box-shadow: var(--shadow-md), rgba(206, 18, 43, 0.03) 0 8px 30px;
        }

        .value-icon-circle {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          font-size: 1.75rem;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          box-shadow: inset 0 2px 5px rgba(0,0,0,0.02);
        }

        .red-glow-bg { background-color: rgba(206, 18, 43, 0.08); }
        .yellow-glow-bg { background-color: rgba(255, 203, 5, 0.12); }

        .value-card h3 {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 0.875rem;
          color: var(--text-primary);
        }

        .value-card p {
          font-size: 0.925rem;
          color: var(--text-secondary);
          line-height: 1.6;
        }

        /* DEALS SECTION */
        .landing-deals-section {
          padding: 6rem 0;
          border-bottom: 1px solid var(--border-color);
        }

        .section-header-split {
          margin-bottom: 3.5rem;
          flex-wrap: wrap;
          gap: 1.25rem;
        }

        .live-pill {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.4rem 0.875rem;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 9999px;
          font-size: 0.775rem;
          font-weight: 700;
          color: var(--text-primary);
          box-shadow: var(--shadow-sm);
        }

        .live-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: var(--success);
        }

        .animate-pulse-dot {
          animation: pulse 1.5s infinite;
        }

        .deals-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
          gap: 2rem;
        }

        .deal-card {
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          overflow: hidden;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          flex-direction: column;
          box-shadow: var(--shadow-sm);
        }

        .deal-card:hover {
          transform: translateY(-3px);
          border-color: var(--primary);
          box-shadow: var(--shadow-md), rgba(206, 18, 43, 0.03) 0 8px 30px;
        }

        .deal-badge-category {
          background-color: var(--bg-surface);
          color: var(--text-secondary);
          padding: 0.5rem 1.25rem;
          font-size: 0.725rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          gap: 0.35rem;
        }

        .cat-icon {
          color: var(--text-muted);
        }

        .deal-content {
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          flex: 1;
          justify-content: space-between;
        }

        .deal-name {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--text-primary);
          line-height: 1.35;
        }

        .deal-sku {
          font-size: 0.725rem;
          color: var(--text-muted);
          margin-top: 0.35rem;
          font-family: monospace;
          background-color: var(--bg-primary);
          padding: 0.15rem 0.4rem;
          border-radius: 4px;
          align-self: flex-start;
          border: 1px solid var(--border-color);
        }

        .deal-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1.75rem;
          padding-top: 1.25rem;
          border-top: 1px dashed var(--border-color);
        }

        .deal-price-block {
          display: flex;
          align-items: baseline;
          gap: 0.15rem;
        }

        .deal-currency {
          font-size: 0.85rem;
          font-weight: 800;
          color: var(--primary);
          margin-right: 0.125rem;
        }

        .deal-price {
          font-size: 1.35rem;
          font-weight: 900;
          color: var(--primary);
          letter-spacing: -0.02em;
        }

        /* INFO & LOCATION */
        .landing-info-section {
          padding: 6rem 0;
          background-color: var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
        }

        .info-layout {
          display: grid;
          grid-template-columns: 1fr 1.1fr;
          gap: 5rem;
          align-items: center;
        }

        .info-text-card {
          display: flex;
          flex-direction: column;
        }

        .info-card-headline {
          font-size: 2.25rem;
          font-weight: 900;
          letter-spacing: -0.03em;
        }

        .info-card-para {
          font-size: 1rem;
          color: var(--text-secondary);
          margin-top: 0.5rem;
          margin-bottom: 3rem;
          line-height: 1.6;
        }

        .info-details-list {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .info-detail-item {
          display: flex;
          gap: 1.25rem;
          align-items: flex-start;
        }

        .info-icon-wrapper {
          width: 42px;
          height: 42px;
          border-radius: var(--radius-sm);
          background-color: rgba(206, 18, 43, 0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .info-detail-icon {
          color: var(--primary);
        }

        .info-detail-item h4 {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .info-detail-item p {
          font-size: 0.925rem;
          color: var(--text-secondary);
          margin-top: 0.2rem;
        }

        /* Simulated map styling */
        .info-map-card {
          height: 400px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          overflow: hidden;
          box-shadow: var(--shadow-lg);
        }

        .simulated-map {
          width: 100%;
          height: 100%;
          background-color: var(--bg-primary);
          background-image: radial-gradient(circle, var(--bg-surface-hover) 10%, transparent 10%);
          background-size: 24px 24px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .map-grid-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(180deg, transparent, rgba(0,0,0,0.03));
          pointer-events: none;
        }

        .map-pin-pulse {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }

        .map-marker-icon {
          color: var(--primary);
          filter: drop-shadow(0 5px 12px rgba(206, 18, 43, 0.45));
          animation: bounce 1s infinite alternate;
        }

        .pulse-ring {
          position: absolute;
          width: 50px;
          height: 50px;
          border: 3px solid var(--primary);
          border-radius: 50%;
          animation: ringPulse 2s infinite;
          opacity: 0;
        }

        .map-label-tag {
          position: absolute;
          bottom: 2rem;
          background-color: var(--bg-secondary);
          border: 1px solid var(--border-color);
          padding: 0.875rem 1.5rem;
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          z-index: 11;
        }

        .map-label-tag strong {
          font-size: 0.9rem;
          color: var(--text-primary);
        }

        .map-label-tag span {
          font-size: 0.775rem;
          color: var(--text-muted);
          margin-top: 0.15rem;
        }

        @keyframes bounce {
          from { transform: translateY(0); }
          to { transform: translateY(-10px); }
        }

        @keyframes ringPulse {
          0% { transform: scale(0.4); opacity: 0.8; }
          100% { transform: scale(1.6); opacity: 0; }
        }

        /* FOOTER */
        .landing-footer {
          padding: 3rem 0;
          background-color: var(--bg-primary);
          border-top: 1px solid var(--border-color);
          font-size: 0.875rem;
          color: var(--text-muted);
        }

        .footer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1.5rem;
        }

        .footer-links {
          display: flex;
          gap: 2rem;
        }

        .footer-links a {
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s;
        }

        .footer-links a:hover {
          color: var(--primary);
        }

        /* RESPONSIVENESS */
        @media (max-width: 1024px) {
          .hero-grid, .info-layout {
            grid-template-columns: 1fr;
            gap: 4rem;
          }
          .hero-text-content {
            align-items: center;
            text-align: center;
          }
          .hero-headline {
            font-size: 3rem;
          }
          .hero-cta-row {
            justify-content: center;
          }
          .values-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        @media (max-width: 768px) {
          .landing-nav-links {
            display: none;
          }
          .landing-mobile-toggle {
            display: flex;
          }
          .landing-header {
            height: 80px;
          }
          .landing-logo-img {
            height: 42px;
          }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
