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
          <div className="orders-header-title-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', paddingRight: '40px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div className="orders-header-icon-wrap">
                <Package size={22} />
              </div>
              <div>
                <h2 className="orders-modal-title">My Orders &amp; Delivery Tracking</h2>
                <p className="orders-modal-subtitle">
                  Customer: <strong>{user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user.username}</strong>
                  {user.phone_number ? ` • +91 ${user.phone_number}` : ''}
                </p>
              </div>
            </div>

            {/* Live Refresh Button */}
            <button
              type="button"
              className="btn-outline"
              onClick={() => loadOrders(true)}
              disabled={refreshing}
              title="Refresh live order tracking status"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                fontSize: '0.8rem',
                borderRadius: '8px',
                cursor: 'pointer',
                border: '1.5px solid #CADFD4',
                background: '#FFFFFF',
                color: '#0A4C36',
                fontWeight: 700
              }}
            >
              <RefreshCw size={14} className={refreshing ? 'itmu-spin' : ''} />
              <span>{refreshing ? 'Refreshing...' : 'Live Sync'}</span>
            </button>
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

                    {/* Order Footer & View Details Toggle */}
                    <div className="order-card-footer" style={{ borderTop: '1px solid #EEF4F0', paddingTop: '12px', marginTop: '6px' }}>
                      <div className="order-address-snippet">
                        <MapPin size={14} style={{ color: '#64748B', flexShrink: 0 }} />
                        <span title={order.deliveryAddress}>{order.deliveryAddress}</span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <div className="order-total-snippet">
                          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Total Paid:</span>
                          <strong style={{ fontSize: '1.05rem', color: '#0A4C36' }}>₹{order.total}</strong>
                        </div>

                        {/* View Details Action Button */}
                        <button
                          type="button"
                          onClick={() => toggleOrderDetails(order.id)}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            border: '1.5px solid #146B3A',
                            background: isExpanded ? '#0A4C36' : '#E8F5E9',
                            color: isExpanded ? '#FFFFFF' : '#0A4C36',
                            fontSize: '0.8rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          <Eye size={14} />
                          <span>{isExpanded ? 'Hide Details' : 'View Details'}</span>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* ================= EXPANDED DETAILED ORDER BREAKDOWN ================= */}
                    {isExpanded && (
                      <div style={{
                        marginTop: '16px',
                        padding: '18px',
                        borderRadius: '12px',
                        background: '#F8FAF9',
                        border: '1.5px solid #CADFD4',
                        animation: 'fadeIn 0.2s ease-in'
                      }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          color: '#0A4C36',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          marginBottom: '14px',
                          borderBottom: '1px solid #E2E8F0',
                          paddingBottom: '8px'
                        }}>
                          <FileText size={16} />
                          <span>Comprehensive Order Receipt &amp; Specifications</span>
                        </div>

                        {/* Complete Products Specification Table */}
                        <div style={{ overflowX: 'auto', marginBottom: '16px' }}>
                          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                            <thead>
                              <tr style={{ borderBottom: '1.5px solid #CADFD4', color: '#527867', textAlign: 'left' }}>
                                <th style={{ padding: '8px 10px' }}>Plant Product</th>
                                <th style={{ padding: '8px 10px' }}>Option</th>
                                <th style={{ padding: '8px 10px', textAlign: 'right' }}>Unit Price</th>
                                <th style={{ padding: '8px 10px', textAlign: 'center' }}>Qty</th>
                                <th style={{ padding: '8px 10px', textAlign: 'right' }}>Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {(order.items || []).map((it, iIdx) => (
                                <tr key={iIdx} style={{ borderBottom: '1px solid #EEF4F0' }}>
                                  <td style={{ padding: '10px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                      <img 
                                        src={it.image || '/images/placeholder_plant.png'} 
                                        alt={it.name}
                                        style={{ width: '36px', height: '36px', borderRadius: '6px', objectFit: 'cover' }}
                                        onError={(e) => { e.currentTarget.src = '/images/placeholder_plant.png'; }}
                                      />
                                      <strong>{it.name}</strong>
                                    </div>
                                  </td>
                                  <td style={{ padding: '10px', color: '#527867' }}>
                                    {it.pot || 'Standard Plant'}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'right' }}>
                                    ₹{it.unitPrice}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'center', fontWeight: 700 }}>
                                    {it.quantity}
                                  </td>
                                  <td style={{ padding: '10px', textAlign: 'right', fontWeight: 800, color: '#0A4C36' }}>
                                    ₹{it.subtotal}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Detailed Price & Address Summary */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', fontSize: '0.84rem' }}>
                          <div style={{ background: '#FFFFFF', padding: '12px 14px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                            <div style={{ fontWeight: 700, color: '#172B24', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                              <MapPin size={14} color="#0A4C36" />
                              <span>Full Shipping Destination</span>
                            </div>
                            <p style={{ margin: 0, color: '#475569', lineHeight: 1.5 }}>
                              {order.deliveryAddress}
                            </p>
                            <p style={{ margin: '6px 0 0 0', color: '#64748B', fontSize: '0.78rem' }}>
                              Payment Method: <strong>{order.paymentMethod}</strong> • Status: <strong style={{ color: '#15803D' }}>Paid</strong>
                            </p>
                          </div>

                          <div style={{ background: '#FFFFFF', padding: '12px 14px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#64748B' }}>
                              <span>Items Subtotal:</span>
                              <strong style={{ color: '#172B24' }}>₹{order.subtotal || order.total}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#64748B' }}>
                              <span>Shipping &amp; Eco-Packaging:</span>
                              <strong style={{ color: order.shippingFee === 0 ? '#00B566' : '#172B24' }}>
                                {order.shippingFee === 0 ? 'FREE' : `₹${order.shippingFee}`}
                              </strong>
                            </div>
                            {order.discountAmount > 0 && (
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', color: '#00B566', fontWeight: 700 }}>
                                <span>Applied Coupon Discount:</span>
                                <span>-₹{order.discountAmount}</span>
                              </div>
                            )}
                            <div style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              borderTop: '1.5px solid #CBD5E1',
                              paddingTop: '6px',
                              marginTop: '6px',
                              fontWeight: 800,
                              fontSize: '1rem',
                              color: '#0A4C36'
                            }}>
                              <span>Final Amount Paid:</span>
                              <span>₹{order.total}</span>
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
