import React, { useState, useRef, useEffect } from 'react';
import {
  Search, Heart, ShoppingBag, MapPin, Sparkles,
  ChevronDown, ChevronRight, X, User, LogOut, Package
} from 'lucide-react';
import AnnouncementBar from './AnnouncementBar';
import { categoryToSlug } from '../utils/categoryUtils';

const NAV_DROPDOWNS = {
  "all": {
    title: "All Products",
    columns: [
      {
        header: "Product Categories",
        items: [
          { label: "All Products & Plants", filter: "all", subtitle: "Explore our complete collection" },
          { label: "Indoor Plants", filter: "Indoor Plants", subtitle: "Air purifiers, low light & more" },
          { label: "Outdoor Plants", filter: "Outdoor Plants", subtitle: "Balcony, palms & sun lovers" },
          { label: "Flowering Plants", filter: "Flowering Plants", subtitle: "Colorful indoor & outdoor blooms" },
          { label: "Seeds & Microgreens", filter: "Seeds", subtitle: "Organic heirloom & vegetable seeds" },
          { label: "Pots & Planters", filter: "Pots & Planters", subtitle: "Self-watering & ceramic glazed" },
          { label: "Plant Care & Soil", filter: "Plant Care", subtitle: "Bio potting mix & fertilizers" },
          { label: "Gifting & Combos", filter: "Gifting & Combos", subtitle: "Curated gift sets & hampers" }
        ]
      },
      {
        header: "Quick Collections",
        items: [
          { label: "🌟 Bestsellers", filter: "bestsellers", subtitle: "Top customer favorites" },
          { label: "🍃 Air Purifying Plants", filter: "air-purifying", subtitle: "NASA recommended clean air" },
          { label: "🐾 Pet Friendly Safe", filter: "pet-friendly", subtitle: "100% safe for dogs & cats" },
          { label: "🌙 Low Light Tolerant", filter: "low-light", subtitle: "Thrives in dark corners" }
        ]
      }
    ]
  },
  "Indoor Plants": {
    title: "Indoor Plants",
    columns: [
      {
        header: "By Special Feature",
        items: [
          { label: "All Indoor Plants", filter: "Indoor Plants", subtitle: "View all indoor plants" },
          { label: "🍃 Air Purifying Plants", filter: "Indoor Plants:air-purifying", subtitle: "Remove toxins & formaldehyde" },
          { label: "🌙 Low Light Plants", filter: "Indoor Plants:low-light", subtitle: "Great for dark rooms & bedrooms" },
          { label: "🐾 Pet Safe Indoor Plants", filter: "Indoor Plants:pet-friendly", subtitle: "Non-toxic for pets" },
          { label: "⚡ Easy Care / Beginner", filter: "Indoor Plants:easy-care", subtitle: "Hard to kill, low effort" }
        ]
      },
      {
        header: "By Space & Room",
        items: [
          { label: "🛏️ Bedroom Plants", filter: "Indoor Plants:Bedroom", subtitle: "Sleep enhancing oxygen producers" },
          { label: "🛋️ Living Room Plants", filter: "Indoor Plants:Living Room", subtitle: "Statement foliage & monsteras" },
          { label: "💼 Office & Desk Plants", filter: "Indoor Plants:Workspace", subtitle: "Compact desktop succulents & ZZ" }
        ]
      }
    ]
  },
  "Outdoor Plants": {
    title: "Outdoor Plants",
    columns: [
      {
        header: "Outdoor Categories",
        items: [
          { label: "All Outdoor Plants", filter: "Outdoor Plants", subtitle: "View all outdoor plants" },
          { label: "🪴 Balcony & Terrace Plants", filter: "Outdoor Plants:Balcony", subtitle: "Perfect for high-rise balconies" },
          { label: "🌴 Palms & Tropical Foliage", filter: "Outdoor Plants:bestseller", subtitle: "Lush fronds & air purifiers" },
          { label: "☀️ Sun Loving Hardy Plants", filter: "Outdoor Plants:easy-care", subtitle: "Tolerates direct afternoon sun" }
        ]
      }
    ]
  },
  "Flowering Plants": {
    title: "Flowering Plants",
    columns: [
      {
        header: "Flowering Varieties",
        items: [
          { label: "All Flowering Plants", filter: "Flowering Plants", subtitle: "View all blooming plants" },
          { label: "🌸 Indoor Flowering", filter: "Flowering Plants:Bedroom", subtitle: "Peace lily & indoor spathe blooms" },
          { label: "🍃 Air Purifying Bloomers", filter: "Flowering Plants:air-purifying", subtitle: "Fragrant air filtering flowers" },
          { label: "✨ Popular Blooming Plants", filter: "Flowering Plants:bestseller", subtitle: "Customer top picks" }
        ]
      }
    ]
  },
  "Seeds": {
    title: "Seeds & Microgreens",
    columns: [
      {
        header: "Seed Collections",
        items: [
          { label: "All Seeds & Microgreens", filter: "Seeds", subtitle: "Browse complete seed range" },
          { label: "🍅 Heirloom Vegetable Seeds", filter: "Seeds:bestseller", subtitle: "100% Non-GMO vegetable seeds" },
          { label: "🌿 Organic Herbs & Greens", filter: "Seeds:Balcony", subtitle: "Balcony kitchen garden seeds" },
          { label: "⭐ Top Rated Seed Packs", filter: "Seeds:trending", subtitle: "High germination rate guarantee" }
        ]
      }
    ]
  },
  "Pots & Planters": {
    title: "Pots & Planters",
    columns: [
      {
        header: "Planter Collections",
        items: [
          { label: "All Pots & Planters", filter: "Pots & Planters", subtitle: "Explore planters & containers" },
          { label: "💧 Self-Watering Pots", filter: "Pots & Planters:easy-care", subtitle: "Wick system automatic watering" },
          { label: "🏺 Ribbed Ceramic Pots", filter: "Pots & Planters:Living Room", subtitle: "Modern glazed home decor pots" },
          { label: "✨ New Arrival Planters", filter: "Pots & Planters:bestseller", subtitle: "Stylish planter sets" }
        ]
      }
    ]
  },
  "Plant Care": {
    title: "Plant Care & Soil",
    columns: [
      {
        header: "Soil & Nourishment",
        items: [
          { label: "All Plant Care & Soil", filter: "Plant Care", subtitle: "Fertilizers, potting mix & tools" },
          { label: "🪴 Bio-Enriched Potting Mix", filter: "Plant Care:Essential", subtitle: "Enriched with vermicompost & neem" },
          { label: "🌿 Organic Fertilizers", filter: "Plant Care:Balcony", subtitle: "Pest control & growth boosters" }
        ]
      }
    ]
  },
  "Gifting & Combos": {
    title: "Gifting & Combos",
    columns: [
      {
        header: "Gift Sets & Value Packs",
        items: [
          { label: "All Gifting & Combos", filter: "Gifting & Combos", subtitle: "Shop green gift sets" },
          { label: "🍃 Air Purifier Trios", filter: "Gifting & Combos:air-purifying", subtitle: "3-plant air purifier set" },
          { label: "🏡 Housewarming Gifts", filter: "Gifting & Combos:Living Room", subtitle: "Potted plant hampers" },
          { label: "💰 Super Saver Combos", filter: "Gifting & Combos:bestseller", subtitle: "Up to 40% OFF combo packs" }
        ]
      }
    ]
  }
};

export default function Header({
  activeCategory,
  setActiveCategory,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onOpenQuiz,
  onSelectProduct,
  user,
  onOpenAuth,
  onLogout,
  onOpenOrders,
  onNavigate,
  currentPath = (typeof window !== 'undefined' ? window.location.pathname : '/'),
  categories = [],
  products = []
}) {
  const [pincode, setPincode] = useState('474001');
  const [showPincodeModal, setShowPincodeModal] = useState(false);
  const [inputPincode, setInputPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const [openDropdown, setOpenDropdown] = useState(null);
  const hoverTimeoutRef = useRef(null);
  const navRef = useRef(null);

  // User profile dropdown & logout confirmation
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserDropdown(false);
        setShowLogoutConfirm(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, []);

  const handlePincodeSubmit = (e) => {
    e.preventDefault();
    if (/^\d{6}$/.test(inputPincode)) {
      setPincode(inputPincode);
      setPincodeStatus({ success: true, text: "Express Delivery (24-48 Hours) Available!" });
      setTimeout(() => setShowPincodeModal(false), 1200);
    } else {
      setPincodeStatus({ success: false, text: "Please enter a valid 6-digit Pincode" });
    }
  };

  const activeProductList = Array.isArray(products) && products.length > 0 ? products : [];

  const filteredSearchResults = (() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return [];

    // Filter strictly by product name matching the query
    const matches = activeProductList.filter(p => {
      const name = (p.name || '').toLowerCase();
      return name.includes(q);
    });

    // Rank results so direct prefix matches and word-start matches appear first
    return matches.sort((a, b) => {
      const nameA = (a.name || '').toLowerCase();
      const nameB = (b.name || '').toLowerCase();
      const aStarts = nameA.startsWith(q);
      const bStarts = nameB.startsWith(q);
      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;

      const aWordStarts = nameA.split(/\s+/).some(w => w.startsWith(q));
      const bWordStarts = nameB.split(/\s+/).some(w => w.startsWith(q));
      if (aWordStarts && !bWordStarts) return -1;
      if (!aWordStarts && bWordStarts) return 1;

      return nameA.localeCompare(nameB);
    });
  })();

  const getProductCount = (filter) => {
    if (!filter || filter === 'all') return activeProductList.length;
    return activeProductList.filter(p => {
      const pCat = typeof p.category === 'object' ? (p.category?.name || '') : (p.category || '');
      const pTag = p.tag || '';
      const pLight = (p.light || '').toLowerCase();
      const pMaint = (p.maintenance || '').toLowerCase();
      const pRoom = p.room || '';
      const isAirPurifying = p.airPurifying || p.air_purifying;
      const isPetFriendly = p.petFriendly || p.pet_friendly;

      if (filter === 'bestsellers') return pTag === 'Bestseller' || p.rating >= 4.8;
      if (filter === 'air-purifying') return isAirPurifying;
      if (filter === 'pet-friendly') return isPetFriendly;
      if (filter === 'low-light') return pLight.includes('low');

      if (filter.includes(':')) {
        const [cat, sub] = filter.split(':');
        if (cat !== 'all' && pCat.toLowerCase() !== cat.toLowerCase()) return false;
        if (sub === 'air-purifying') return isAirPurifying;
        if (sub === 'low-light') return pLight.includes('low');
        if (sub === 'pet-friendly') return isPetFriendly;
        if (sub === 'bestseller' || sub === 'bestsellers') return pTag === 'Bestseller' || p.rating >= 4.8;
        if (sub === 'trending') return pTag === 'Trending' || pTag === 'Top Rated';
        if (sub === 'easy-care') return pMaint.includes('easy') || pMaint.includes('low') || pMaint.includes('zero') || pCat === 'Pots & Planters';
        if (['Bedroom', 'Living Room', 'Balcony', 'Workspace', 'Desk'].includes(sub)) return pRoom === sub;
        if (pTag === sub) return true;
        return true;
      }
      return pCat.toLowerCase() === filter.toLowerCase();
    }).length;
  };

  const scrollToProducts = () => {
    setTimeout(() => {
      const el = document.getElementById('products');
      if (el) {
        const headerOffset = 130;
        const elementPosition = el.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    }, 50);
  };

  const handleLogoClick = () => {
    if (onNavigate) {
      onNavigate('/');
    } else if (setActiveCategory) {
      setActiveCategory('all');
    }
  };

  const handleCategoryClick = (cat) => {
    const catName = typeof cat === 'string' ? cat : (cat.name || cat.id);
    const slug = categoryToSlug(catName);
    const targetUrl = slug === 'all' ? '/collections/all' : `/collections/${slug}`;
    if (onNavigate) {
      onNavigate(targetUrl);
    } else if (setActiveCategory) {
      setActiveCategory(catName);
      scrollToProducts();
    }
  };

  const isCatActive = (cat) => {
    const catName = typeof cat === 'string' ? cat : (cat.name || cat.id);
    const slug = categoryToSlug(catName);

    if (currentPath && currentPath.startsWith('/collections')) {
      const match = currentPath.match(/^\/collections(?:\/([^\/?#]+))?\/?$/);
      const urlSlug = match ? (match[1] || 'all').toLowerCase() : 'all';
      if (urlSlug === slug) return true;
      if ((slug === 'flowering-plants' || slug === 'flowers') && (urlSlug === 'flowers' || urlSlug === 'flowering-plants')) return true;
      if (slug === 'fruits-plants' && (urlSlug === 'fruits-plants' || urlSlug === 'outdoor-plants')) return true;
      if (slug === 'vegetables-crops' && (urlSlug === 'vegetables-crops' || urlSlug === 'seeds')) return true;
      return false;
    }

    if (slug === 'all') return !activeCategory || activeCategory === 'all';
    return (
      activeCategory === catName ||
      activeCategory === (cat.id || '') ||
      categoryToSlug(activeCategory) === slug
    );
  };

  // Deduplicate navigation categories dynamically by slug to prevent any duplicate tabs
  const uniqueNavCategories = (categories && categories.length > 0 ? categories : []).reduce((acc, cat) => {
    const catObj = typeof cat === 'string' ? { id: cat, name: cat } : cat;
    const slug = categoryToSlug(catObj.name || catObj.id);
    if (!acc.some(item => categoryToSlug(item.name || item.id) === slug)) {
      acc.push(catObj);
    }
    return acc;
  }, []);

  return (
    <>
      <div className="sticky-header-wrapper">
        {/* 1. Sticky Floating Announcement Bar */}
        <AnnouncementBar />

        {/* 2. Main Header */}
        <header className="site-header">
          <div className="container">
            <div className="header-top">

              {/* Logo & Co-Branding Header */}
              <div
                className="brand-logo-wrapper"
                onClick={handleLogoClick}
              >
                {/* ITM University Official Logo */}
                <img
                  src="/images/itm_logo.png"
                  alt="ITM University Logo"
                  className="header-itm-logo"
                />

                {/* Vertical Divider */}
                <div className="header-logo-divider" />

                {/* ITM E-Haat Logo */}
                <img
                  src="/images/itmu_ehaat_logo.png"
                  alt="ITM E-Haat"
                  className="header-ehaat-logo"
                />
              </div>

              {/* Live Search Bar (Center) */}
              <div className="header-search">
                <div className="search-input-wrapper">
                  <Search size={18} style={{ color: '#64748B', marginRight: '10px', flexShrink: 0 }} />
                  <input
                    type="text"
                    placeholder="Search plants, seeds, pots, organic fertilizers..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsSearchOpen(true);
                    }}
                    onFocus={() => setIsSearchOpen(true)}
                  />
                  {searchQuery && (
                    <X
                      size={16}
                      style={{ cursor: 'pointer', color: '#64748B', flexShrink: 0 }}
                      onClick={() => { setSearchQuery(''); setIsSearchOpen(false); }}
                    />
                  )}
                </div>

                {/* Search Dropdown Popup */}
                {isSearchOpen && searchQuery.trim() !== '' && (
                  <div className="search-dropdown">
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', marginBottom: '8px' }}>
                      SEARCH RESULTS ({filteredSearchResults.length})
                    </div>
                    {filteredSearchResults.length > 0 ? (
                      filteredSearchResults.map(product => (
                        <div
                          key={product.id}
                          className="search-item"
                          onClick={() => {
                            onSelectProduct(product);
                            setIsSearchOpen(false);
                            setSearchQuery('');
                          }}
                        >
                          <img 
                            src={product.image} 
                            alt={product.name} 
                            onError={(e) => { e.currentTarget.src = "/images/placeholder_plant.png"; }} 
                          />
                          <div>
                            <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#0A4C36' }}>{product.name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                              {typeof product.category === 'object' ? (product.category?.name || '') : product.category}
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div style={{ padding: '16px', textAlign: 'center', color: '#64748B', fontSize: '0.85rem' }}>
                        No products found for "{searchQuery}".
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Header Right Controls: Pincode & Actions */}
              <div className="header-mid-controls">
                {/* Pincode Selector */}
                <button className="pincode-btn" onClick={() => setShowPincodeModal(true)}>
                  <MapPin size={14} style={{ color: '#00B566', flexShrink: 0 }} />
                  <div>
                    <div style={{ fontSize: '0.6rem', color: '#64748B', lineHeight: '1' }}>Deliver to</div>
                    <div style={{ fontSize: '0.78rem', fontWeight: '700', whiteSpace: 'nowrap' }}>
                      {pincode} <span className="pincode-express-tag">- Express</span>
                    </div>
                  </div>
                  <ChevronDown size={12} style={{ flexShrink: 0 }} />
                </button>

                {/* Actions: Quiz, Orders, Login/Account, Wishlist, Cart */}
                <div className="header-actions">
                  <button className="quiz-pill-btn" onClick={onOpenQuiz}>
                    <Sparkles size={14} style={{ flexShrink: 0 }} />
                    <span className="quiz-btn-text">Plant Finder</span>
                  </button>

                  {/* Orders Button */}
                  <button 
                    className="action-icon-btn header-orders-btn" 
                    onClick={onOpenOrders} 
                    title="My Orders & Tracking"
                    id="header-orders-action-btn"
                  >
                    <Package size={18} style={{ flexShrink: 0 }} />
                    <span>Orders</span>
                  </button>

                  {/* Login / Account Button with Minimal Dropdown Menu */}
                  {user ? (
                    <div className="header-user-menu" ref={userMenuRef}>
                      <button
                        className={`minimal-user-profile-btn ${showUserDropdown ? 'active' : ''}`}
                        onClick={() => {
                          setShowUserDropdown(!showUserDropdown);
                          setShowLogoutConfirm(false);
                        }}
                        title="Account Menu"
                        aria-expanded={showUserDropdown}
                        id="user-account-menu-btn"
                        type="button"
                      >
                        <User size={18} className="minimal-user-icon" />
                        <span className="minimal-user-name">{user.first_name || user.username}</span>
                        <ChevronDown 
                          size={14} 
                          className="minimal-chevron-icon"
                          style={{
                            transform: showUserDropdown ? 'rotate(180deg)' : 'rotate(0deg)'
                          }} 
                        />
                      </button>

                      {/* Dropdown Menu Popover */}
                      {showUserDropdown && (
                        <div className="minimal-profile-dropdown" role="menu">
                          {!showLogoutConfirm ? (
                            <>
                              <button
                                type="button"
                                className="minimal-dropdown-item"
                                onClick={() => setShowUserDropdown(false)}
                                role="menuitem"
                                id="user-menu-profile-btn"
                              >
                                <User size={15} style={{ color: '#245C45' }} />
                                <span>My Profile</span>
                              </button>
                              
                              <button
                                type="button"
                                className="minimal-dropdown-item"
                                onClick={() => {
                                  setShowUserDropdown(false);
                                  if (onOpenOrders) onOpenOrders();
                                }}
                                role="menuitem"
                                id="user-menu-orders-btn"
                              >
                                <Package size={15} style={{ color: '#245C45' }} />
                                <span>My Orders</span>
                              </button>

                              <div className="minimal-dropdown-divider" />

                              <button
                                type="button"
                                className="minimal-dropdown-item logout-option"
                                onClick={() => setShowLogoutConfirm(true)}
                                role="menuitem"
                                id="user-logout-option-btn"
                              >
                                <LogOut size={15} />
                                <span>Logout</span>
                              </button>
                            </>
                          ) : (
                            <div className="minimal-logout-confirm">
                              <p className="minimal-confirm-title">Are you sure you want to log out?</p>
                              <div className="minimal-confirm-actions">
                                <button
                                  type="button"
                                  className="minimal-confirm-cancel-btn"
                                  onClick={() => setShowLogoutConfirm(false)}
                                  id="confirm-logout-cancel-btn"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="minimal-confirm-logout-btn"
                                  onClick={() => {
                                    setShowUserDropdown(false);
                                    setShowLogoutConfirm(false);
                                    onLogout();
                                  }}
                                  id="confirm-logout-action-btn"
                                >
                                  Confirm
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <button className="login-header-btn" onClick={onOpenAuth} title="Login / Register">
                      <User size={18} style={{ flexShrink: 0 }} />
                      <span>Login</span>
                    </button>
                  )}

                  <button className="action-icon-btn" onClick={onOpenWishlist} title="Wishlist">
                    <Heart size={18} style={{ flexShrink: 0 }} />
                    <span>Wishlist</span>
                    {wishlistCount > 0 && <span className="badge-count">{wishlistCount}</span>}
                  </button>

                  <button className="action-icon-btn" onClick={onOpenCart} title="Cart">
                    <ShoppingBag size={18} style={{ flexShrink: 0 }} />
                    <span>Cart</span>
                    {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* 3. Category Links Navbar - Navigates directly to /collections/:slug with NO dropdown */}
          <nav className="category-nav" ref={navRef}>
            <div className="container nav-container">
              <ul className="nav-links">
                {uniqueNavCategories.map(cat => {
                  const catObj = typeof cat === 'string' ? { id: cat, name: cat } : cat;
                  const isActive = isCatActive(catObj);

                  return (
                    <li key={catObj.id || catObj.name} className="nav-item-li">
                      <button
                        type="button"
                        className={`nav-item-btn ${isActive ? 'active' : ''}`}
                        onClick={() => handleCategoryClick(catObj)}
                        title={`View ${catObj.name} Collection`}
                      >
                        <span className="nav-text">{catObj.name}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>
        </header>
      </div>

      {/* Pincode Modal */}
      {showPincodeModal && (
        <div className="modal-overlay" onClick={() => setShowPincodeModal(false)}>
          <div className="modal-card" style={{ maxWidth: '440px' }} onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setShowPincodeModal(false)}>
              <X size={20} />
            </button>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <MapPin size={36} style={{ color: '#0A4C36', marginBottom: '8px' }} />
              <h3 style={{ fontSize: '1.4rem' }}>Check Delivery Pincode</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748B' }}>
                Enter your pincode to check ITMU e-haat plant delivery availability and speed.
              </p>
            </div>
            <form onSubmit={handlePincodeSubmit}>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                <input
                  type="text"
                  placeholder="e.g. 474001"
                  value={inputPincode}
                  onChange={e => setInputPincode(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1.5px solid #CBD5E1',
                    fontSize: '1rem',
                    fontWeight: '600'
                  }}
                  autoFocus
                />
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '12px 20px', borderRadius: '8px' }}
                >
                  Verify
                </button>
              </div>
            </form>
            {pincodeStatus && (
              <div style={{
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: '600',
                background: pincodeStatus.success ? '#EBF5F0' : '#FFE4E6',
                color: pincodeStatus.success ? '#0A4C36' : '#E11D48',
                textAlign: 'center'
              }}>
                {pincodeStatus.text}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
