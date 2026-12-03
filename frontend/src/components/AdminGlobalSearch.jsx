import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  X,
  Package,
  ShoppingCart,
  User,
  ArrowRight,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { adminGlobalSearch } from '../services/api';

export default function AdminGlobalSearch({ onNavigate }) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState({ products: [], orders: [], customers: [], total: 0 });
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced live database search
  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults({ products: [], orders: [], customers: [], total: 0 });
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const timer = setTimeout(async () => {
      const res = await adminGlobalSearch(trimmed, { limit: 5, signal: controller.signal });
      if (controller.signal.aborted || res?.status === 'aborted') return;

      if (res && res.status === 'success') {
        setResults({
          products: res.products || [],
          orders: res.orders || [],
          customers: res.customers || [],
          total: res.total ?? ((res.products?.length || 0) + (res.orders?.length || 0) + (res.customers?.length || 0))
        });
        setError(null);
      } else {
        setResults({ products: [], orders: [], customers: [], total: 0 });
        setError(res?.message || 'Unable to fetch search results.');
      }
      setLoading(false);
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleClear = () => {
    setQuery('');
    setResults({ products: [], orders: [], customers: [], total: 0 });
    setError(null);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const navigateTo = (path) => {
    setIsOpen(false);
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.href = path;
    }
  };

  const trimmedQuery = query.trim();
  const showDropdown = isOpen && trimmedQuery.length > 0;

  return (
    <div className="itmu-global-search-wrap" ref={containerRef}>
      <div className="itmu-search-bar">
        <Search size={18} className="itmu-search-icon" />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search products, orders, customers..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onFocus={() => {
            if (trimmedQuery) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          className="itmu-search-input"
          aria-label="Global admin search across products, orders, and customers"
          aria-expanded={showDropdown}
          autoComplete="off"
        />
        {loading && (
          <Loader2 size={15} className="itmu-spin itmu-search-spinner" aria-label="Searching..." />
        )}
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="itmu-search-clear"
            aria-label="Clear search"
            title="Clear search"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {showDropdown && (
        <div className="itmu-global-search-dropdown" role="listbox" aria-label="Search results">
          {loading ? (
            <div className="itmu-search-state">
              <Loader2 size={18} className="itmu-spin" color="#047857" />
              <span>Searching database records...</span>
            </div>
          ) : error ? (
            <div className="itmu-search-state itmu-search-state--error">
              <AlertCircle size={18} color="#DC2626" />
              <span>{error}</span>
            </div>
          ) : results.total === 0 ? (
            <div className="itmu-search-empty">
              <Search size={24} color="#94A3B8" />
              <div className="itmu-search-empty-title">No results found</div>
              <div className="itmu-search-empty-desc">
                No products, orders, or customers matched &ldquo;{trimmedQuery}&rdquo;.
              </div>
            </div>
          ) : (
            <div className="itmu-search-groups">
              {/* Products Group */}
              {results.products.length > 0 && (
                <div className="itmu-search-group">
                  <div className="itmu-search-group-header">
                    <span className="itmu-search-group-title">
                      <Package size={13} />
                      Products ({results.products.length})
                    </span>
                    <button
                      type="button"
                      className="itmu-search-view-all"
                      onClick={() => navigateTo('/admin/products')}
                    >
                      Manage Products <ArrowRight size={12} />
                    </button>
                  </div>
                  {results.products.map((prod) => (
                    <button
                      key={`prod-${prod.rawId || prod.id}`}
                      type="button"
                      className="itmu-search-result-item"
                      onClick={() => navigateTo(`/admin/products/edit/${prod.rawId || prod.id}`)}
                    >
                      <img
                        src={prod.image || '/images/placeholder_plant.png'}
                        alt={prod.name}
                        className="itmu-search-thumb"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/images/placeholder_plant.png';
                        }}
                      />
                      <div className="itmu-search-item-main">
                        <div className="itmu-search-item-top">
                          <span className="itmu-search-item-title">{prod.name}</span>
                          <span className="itmu-search-type-badge itmu-search-type-badge--product">Product</span>
                        </div>
                        <div className="itmu-search-item-sub">
                          <span>{prod.category || 'General'}</span>
                          <span>•</span>
                          <strong>₹{Number(prod.price || 0).toLocaleString('en-IN')}</strong>
                          <span>•</span>
                          <span>{prod.stockStatus}</span>
                        </div>
                      </div>
                      <ArrowRight size={14} className="itmu-search-item-arrow" />
                    </button>
                  ))}
                </div>
              )}

              {/* Orders Group */}
              {results.orders.length > 0 && (
                <div className="itmu-search-group">
                  <div className="itmu-search-group-header">
                    <span className="itmu-search-group-title">
                      <ShoppingCart size={13} />
                      Orders ({results.orders.length})
                    </span>
                    <button
                      type="button"
                      className="itmu-search-view-all"
                      onClick={() => navigateTo('/admin/orders')}
                    >
                      Manage Orders <ArrowRight size={12} />
                    </button>
                  </div>
                  {results.orders.map((ord) => (
                    <button
                      key={`ord-${ord.id || ord.order_number}`}
                      type="button"
                      className="itmu-search-result-item"
                      onClick={() => navigateTo(`/admin/orders?order=${encodeURIComponent(ord.order_number || ord.id)}`)}
                    >
                      <div className="itmu-search-icon-box itmu-search-icon-box--order">
                        <ShoppingCart size={16} />
                      </div>
                      <div className="itmu-search-item-main">
                        <div className="itmu-search-item-top">
                          <span className="itmu-search-item-title">#{ord.order_number || ord.id}</span>
                          <span className="itmu-search-type-badge itmu-search-type-badge--order">Order</span>
                        </div>
                        <div className="itmu-search-item-sub">
                          <span>{ord.customer_name || 'Guest Customer'}</span>
                          <span>•</span>
                          <strong>₹{Number(ord.total_amount || 0).toLocaleString('en-IN')}</strong>
                          <span>•</span>
                          <span className="itmu-search-status-text">{ord.status_display || ord.status}</span>
                        </div>
                      </div>
                      <ArrowRight size={14} className="itmu-search-item-arrow" />
                    </button>
                  ))}
                </div>
              )}

              {/* Customers Group */}
              {results.customers.length > 0 && (
                <div className="itmu-search-group">
                  <div className="itmu-search-group-header">
                    <span className="itmu-search-group-title">
                      <User size={13} />
                      Customers ({results.customers.length})
                    </span>
                    <button
                      type="button"
                      className="itmu-search-view-all"
                      onClick={() => navigateTo('/admin/customers')}
                    >
                      Manage Customers <ArrowRight size={12} />
                    </button>
                  </div>
                  {results.customers.map((cust) => (
                    <button
                      key={`cust-${cust.id}`}
                      type="button"
                      className="itmu-search-result-item"
                      onClick={() => navigateTo(`/admin/customers?customer=${encodeURIComponent(cust.id)}`)}
                    >
                      <div className="itmu-search-icon-box itmu-search-icon-box--customer">
                        {(cust.name || cust.username || 'C')[0].toUpperCase()}
                      </div>
                      <div className="itmu-search-item-main">
                        <div className="itmu-search-item-top">
                          <span className="itmu-search-item-title">{cust.name || cust.username}</span>
                          <span className="itmu-search-type-badge itmu-search-type-badge--customer">Customer</span>
                        </div>
                        <div className="itmu-search-item-sub">
                          <span>{cust.email || `@${cust.username}`}</span>
                          {cust.phone && (
                            <>
                              <span>•</span>
                              <span>{cust.phone}</span>
                            </>
                          )}
                        </div>
                      </div>
                      <ArrowRight size={14} className="itmu-search-item-arrow" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
