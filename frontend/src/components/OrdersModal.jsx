import React, { useState, useEffect } from 'react';
import { 
  X, 
  Package, 
  Truck, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Lock, 
  ShoppingBag, 
  MapPin,
  RefreshCw,
  AlertCircle,
  Eye,
  Calendar,
  CreditCard,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';
import { fetchUserOrders } from '../services/api';

export default function OrdersModal({ isOpen, onClose, user, onOpenAuth }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState(null); // Track which order has "View Details" open

  // Status badge styling and milestone progression helper
  const getStatusStyles = (statusStr = '') => {
    const s = String(statusStr || '').toLowerCase();
    if (s.includes('cancel')) {
      return { bg: '#FEE2E2', color: '#DC2626', progress: '0%', step: 0, label: 'Cancelled' };
    }
    if (s.includes('deliver')) {
      return { bg: '#DCFCE7', color: '#16A34A', progress: '100%', step: 5, label: 'Delivered' };
    }
    if (s.includes('out for delivery')) {
      return { bg: '#FFF7ED', color: '#EA580C', progress: '85%', step: 4, label: 'Out for Delivery' };
    }
    if (s.includes('ship') || s.includes('dispatch')) {
      return { bg: '#EEF2FF', color: '#4F46E5', progress: '70%', step: 3, label: 'Shipped' };
    }
    if (s.includes('process') || s.includes('pack')) {
      return { bg: '#EFF6FF', color: '#2563EB', progress: '50%', step: 2, label: 'Processing' };
    }
    if (s.includes('confirm')) {
      return { bg: '#F0FDFA', color: '#0D9488', progress: '35%', step: 1.5, label: 'Confirmed' };
    }
    // Default Pending
    return { bg: '#FEF3C7', color: '#D97706', progress: '18%', step: 1, label: 'Pending' };
  };

  const loadOrders = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const userPhone = user?.phone_number || '';
      const userEmail = user?.email || '';
      const liveOrders = await fetchUserOrders({ phone: userPhone, email: userEmail });

      if (liveOrders && Array.isArray(liveOrders)) {
        const mapped = liveOrders.map(ord => {
          const stStyles = getStatusStyles(ord.status_display || ord.status || 'Pending');
          const items = Array.isArray(ord.items) ? ord.items.map(it => {
            const uPrice = Number(it.price || it.unit_price || 0);
            const q = Number(it.quantity || 1);
            const sTotal = Number(it.subtotal || it.total || it.total_price || (uPrice * q));
            return {
              id: it.id,
              name: it.name || it.product_name || 'Botanical Plant',
              price: uPrice,
              unitPrice: uPrice,
              quantity: q,
              subtotal: sTotal,
              image: it.image || it.product_image || '/images/placeholder_plant.png',
              pot: it.pot || it.pot_option || ''
            };
          }) : [];

          return {
            id: ord.order_number || ord.order_id || ord.id,
            rawId: ord.id,
            date: ord.formatted_date || ord.created_at || 'Recent Order',
            status: ord.status_display || ord.status || 'Pending',
            statusStyles: stStyles,
            expectedDelivery: ord.estimated_delivery || ord.expected_delivery || 'Within 2-3 Business Days',
            subtotal: Number(ord.subtotal || ord.total_amount || 0),
            shippingFee: Number(ord.shipping_fee || 0),
            discountAmount: Number(ord.discount_amount || 0),
            total: Number(ord.total_amount || ord.total || 0),
            deliveryAddress: ord.delivery_address || ord.shipping_address || 'Delivery Address on File',
            paymentMethod: ord.payment_method || 'Online Payment (UPI/Card)',
            paymentStatus: ord.payment_status || 'Paid',
            items: items
          };
        });
        setOrders(mapped);
        return;
      }
    } catch (err) {
      console.warn('Failed to load database orders:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }

    setOrders([]);
  };

  useEffect(() => {
    if (isOpen) {
      loadOrders();
      setExpandedOrderId(null);
    }
  }, [isOpen, user]);

  // Real-time synchronization when order changes
  useEffect(() => {
    if (!isOpen) return;
    const handleSync = () => loadOrders(true);
    window.addEventListener('ehaat_data_changed', handleSync);
    return () => window.removeEventListener('ehaat_data_changed', handleSync);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setExpandedOrderId(null);
    onClose();
  };

  const toggleOrderDetails = (orderId) => {
    setExpandedOrderId(prev => prev === orderId ? null : orderId);
  };

  // If not logged in, enforce authentication barrier
  if (!user) {
    return (
      <div className="ehaat-modal-overlay" onClick={handleClose}>
        <div 
          className="modal-card orders-gate-card" 
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
        >
          <button className="ehaat-modal-close" onClick={handleClose} type="button">
            <X size={20} />
          </button>

          <div className="orders-locked-content">
            <div className="orders-locked-icon-wrap">
              <Lock size={32} />
            </div>
            <h3 className="orders-locked-title">Login to View Your Orders</h3>
            <p className="orders-locked-desc">
              Your orders and real-time plant delivery tracking are protected. Please sign in or register to view them.
            </p>
            <button
              className="ehaat-primary-btn"
              onClick={() => {
                handleClose();
                onOpenAuth();
              }}
              style={{ marginTop: '16px' }}
            >
              <span>Sign In / Register</span>
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ehaat-modal-overlay" onClick={handleClose}>
      <div 
        className="modal-card orders-modal-card" 
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Close */}
        <button 
          className="ehaat-modal-close" 
          onClick={handleClose} 
          type="button"
          aria-label="Close orders"
        >
          <X size={20} />
        </button>

        {/* Modal Header */}
        <div className="orders-modal-header">
          <div className="orders-header-title-row">
            <div className="orders-header-icon-wrap">
              <Package size={22} />
            </div>
            <div className="orders-header-text">
              <h2 className="orders-modal-title">My Orders &amp; Delivery Tracking</h2>
              <p className="orders-modal-subtitle">
                Customer: <strong>{user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user.username}</strong>
                {user.phone_number ? ` • +91 ${user.phone_number}` : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Orders List Body */}
        <div className="orders-modal-body">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '50px 0', color: '#64748B' }}>
              <RefreshCw size={32} className="itmu-spin" style={{ margin: '0 auto 12px auto', color: '#0A4C36' }} />
              <p style={{ fontWeight: 600 }}>Fetching real-time orders from store database...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="orders-empty-state" style={{ textAlign: 'center', padding: '60px 20px' }}>
              <Package size={52} style={{ color: '#CBD5E1', marginBottom: '14px' }} />
              <h4 style={{ fontSize: '1.2rem', color: '#172B24', margin: '0 0 6px 0' }}>No orders placed yet</h4>
              <p style={{ color: '#64748B', fontSize: '0.9rem', margin: 0 }}>
                Explore our lush indoor plants and fresh seeds, and place your first order!
              </p>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order, idx) => {
                const isExpanded = expandedOrderId === order.id;
                const stStyles = order.statusStyles;

                return (
                  <div key={order.id || idx} className="order-card" style={{ marginBottom: '18px' }}>
                    {/* Order Card Top Bar */}
                    <div className="order-card-header">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span className="order-id-badge" style={{ fontFamily: 'monospace', fontSize: '0.88rem' }}>
                            Order #{order.id}
                          </span>
                          <span style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: '#DCFCE7',
                            color: '#15803D'
                          }}>
                            {order.paymentStatus === 'paid' ? 'Paid' : order.paymentStatus}
                          </span>
                        </div>
                        <span className="order-date-text" style={{ marginTop: '4px' }}>
                          Placed on: {order.date}
                        </span>
                      </div>

                      {/* Status Badge */}
                      <div 
                        className="order-status-badge"
                        style={{
                          backgroundColor: stStyles.bg,
                          color: stStyles.color,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '6px 14px',
                          borderRadius: '9999px',
                          fontWeight: '800',
                          fontSize: '0.82rem',
                          border: `1.5px solid ${stStyles.color}33`
                        }}
                      >
                        <Truck size={15} />
                        <span>{stStyles.label || order.status}</span>
                      </div>
                    </div>

                    {/* Delivery Progress Bar */}
                    <div className="order-tracker-box">
                      <div className="tracker-header">
                        <div className="tracker-eta">
                          <Clock size={14} style={{ color: '#0A4C36' }} />
                          <span>Status: <strong>{order.status}</strong> • Expected: <strong>{order.expectedDelivery}</strong></span>
                        </div>
                        <span className="tracker-live-tag">● Live Tracking</span>
                      </div>

                      <div className="tracker-progress-track">
                        <div 
                          className="tracker-progress-fill" 
                          style={{ 
                            width: stStyles.progress,
                            backgroundColor: stStyles.color 
                          }} 
                        />
                      </div>

                      <div className="tracker-steps">
                        <span className={`step-point ${stStyles.step >= 1 ? 'completed' : ''}`}>Pending</span>
                        <span className={`step-point ${stStyles.step >= 1.5 ? 'completed' : ''}`}>Confirmed</span>
                        <span className={`step-point ${stStyles.step >= 2 ? 'completed' : ''}`}>Processing</span>
                        <span className={`step-point ${stStyles.step >= 3 ? 'completed' : ''}`}>Shipped</span>
                        <span className={`step-point ${stStyles.step >= 5 ? 'completed' : ''}`}>Delivered</span>
                      </div>
                    </div>

                    {/* Order Products Preview */}
                    <div className="order-items-list">
                      {(order.items || []).map((item, itemIdx) => (
                        <div key={itemIdx} className="order-item-row">
                          <img 
                            src={item.image || '/images/placeholder_plant.png'} 
                            alt={item.name}
                            className="order-item-thumb"
                            onError={(e) => { e.currentTarget.src = '/images/placeholder_plant.png'; }}
                          />
                          <div className="order-item-details">
                            <div className="order-item-name">{item.name}</div>
                            {item.pot && (
                              <div className="order-item-spec" style={{ color: '#0A4C36', fontWeight: 600 }}>
                                Option: {item.pot}
                              </div>
                            )}
                            <div className="order-item-qty">
                              Quantity: <strong>{item.quantity}</strong> • ₹{item.unitPrice} each
                            </div>
                          </div>
                          <div className="order-item-price">
                            ₹{item.subtotal}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Dedicated Delivery Address Block */}
                    <div className="order-card-address-block">
                      <div className="order-address-icon-wrap">
                        <MapPin size={15} />
                      </div>
                      <div className="order-address-info">
                        <span className="order-address-label">Delivery Destination</span>
                        <span className="order-address-value">{order.deliveryAddress}</span>
                      </div>
                    </div>

                    {/* Order Summary & View Details Action Bar */}
                    <div className="order-card-action-bar">
                      <div className="order-summary-group">
                        <div className="order-summary-col">
                          <span className="summary-col-label">Total Amount</span>
                          <span className="summary-col-value total-value">₹{order.total}</span>
                        </div>
                        <div className="summary-col-divider" />
                        <div className="order-summary-col">
                          <span className="summary-col-label">Paid Amount</span>
                          <div className="summary-col-paid-wrap">
                            <span className="summary-col-value paid-value">₹{order.total}</span>
                            <span className="order-paid-status-pill">Paid</span>
                          </div>
                        </div>
                      </div>

                      {/* View Details Action Button */}
                      <button
                        type="button"
                        className={`order-view-details-btn ${isExpanded ? 'active' : ''}`}
                        onClick={() => toggleOrderDetails(order.id)}
                        aria-expanded={isExpanded}
                      >
                        <Eye size={15} />
                        <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                        {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                      </button>
                    </div>

                    {/* ================= EXPANDED DETAILED ORDER BREAKDOWN ================= */}
                    {isExpanded && (
                      <div className="order-expanded-details">
                        <div className="expanded-details-header">
                          <FileText size={16} />
                          <span>Order Receipt &amp; Specifications</span>
                        </div>

                        {/* Complete Products Specification Table */}
                        <div className="expanded-table-wrapper">
                          <table className="expanded-products-table">
                            <thead>
                              <tr>
                                <th>Plant Product</th>
                                <th>Option</th>
                                <th style={{ textAlign: 'right' }}>Unit Price</th>
                                <th style={{ textAlign: 'center' }}>Qty</th>
                                <th style={{ textAlign: 'right' }}>Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(order.items || []).map((it, iIdx) => (
                                <tr key={iIdx}>
                                  <td>
                                    <div className="table-product-cell">
                                      <img 
                                        src={it.image || '/images/placeholder_plant.png'} 
                                        alt={it.name}
                                        className="table-product-thumb"
                                        onError={(e) => { e.currentTarget.src = '/images/placeholder_plant.png'; }}
                                      />
                                      <span className="table-product-name">{it.name}</span>
                                    </div>
                                  </td>
                                  <td className="table-option-cell">
                                    {it.pot || 'Standard Plant'}
                                  </td>
                                  <td style={{ textAlign: 'right' }}>
                                    ₹{it.unitPrice}
                                  </td>
                                  <td style={{ textAlign: 'center', fontWeight: 700 }}>
                                    {it.quantity}
                                  </td>
                                  <td style={{ textAlign: 'right', fontWeight: 800, color: '#0A4C36' }}>
                                    ₹{it.subtotal}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Detailed Price & Address Summary Grid */}
                        <div className="expanded-summary-grid">
                          <div className="expanded-info-card">
                            <div className="expanded-card-title">
                              <MapPin size={14} color="#0A4C36" />
                              <span>Full Shipping Destination</span>
                            </div>
                            <p className="expanded-address-text">
                              {order.deliveryAddress}
                            </p>
                            <div className="expanded-meta-text">
                              Payment: <strong>{order.paymentMethod}</strong> • Status: <strong style={{ color: '#15803D' }}>Paid</strong>
                            </div>
                          </div>

                          <div className="expanded-info-card">
                            <div className="expanded-price-row">
                              <span className="price-label">Items Subtotal:</span>
                              <strong className="price-val">₹{order.subtotal || order.total}</strong>
                            </div>
                            <div className="expanded-price-row">
                              <span className="price-label">Shipping &amp; Delivery:</span>
                              <strong className={`price-val ${order.shippingFee === 0 ? 'free' : ''}`}>
                                {order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}
                              </strong>
                            </div>
                            {order.discountAmount > 0 && (
                              <div className="expanded-price-row discount">
                                <span className="price-label">Coupon Discount:</span>
                                <strong className="price-val">-₹{order.discountAmount}</strong>
                              </div>
                            )}
                            <div className="expanded-price-row total-paid-row">
                              <span className="total-label">Final Amount Paid:</span>
                              <span className="total-val">₹{order.total}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
