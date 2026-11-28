import React, { useState, useEffect } from 'react';
import { 
  X, 
  CheckCircle, 
  ShieldCheck, 
  Truck, 
  CreditCard, 
  Smartphone, 
  Banknote, 
  Sparkles,
  Copy,
  Check,
  ShoppingBag,
  ArrowRight,
  Package,
  Calendar,
  MapPin,
  RefreshCw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { submitOrder, fetchPincodeDetails } from '../services/api';

export default function CheckoutModal({ 
  isOpen, 
  onClose, 
  cartItems = [], 
  summary, 
  onOrderSuccess,
  onViewOrders,
  user
}) {
  const [step, setStep] = useState(1); // 1: Shipping Address, 2: Payment, 3: Confirmation
  const [formData, setFormData] = useState({
    name: user?.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : (user?.username || ''),
    phone: user?.phone_number || user?.profile?.phone_number || '',
    email: user?.email || '',
    pincode: user?.pincode || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    paymentMethod: 'upi'
  });

  const [orderId, setOrderId] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);
  const [orderedItemsSnapshot, setOrderedItemsSnapshot] = useState([]);
  const [orderSummarySnapshot, setOrderSummarySnapshot] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedOrderId, setCopiedOrderId] = useState(false);

  // Dynamic PIN Code Lookup State
  const [isFetchingPincode, setIsFetchingPincode] = useState(false);
  const [pincodeDetected, setPincodeDetected] = useState(null);
  const [pincodeMessage, setPincodeMessage] = useState('');

  // RESET STATE COMPLETELY EVERY TIME THE MODAL OPENS
  // This guarantees that placing one order never locks or interferes with subsequent orders!
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setErrorMessage('');
      setIsSubmitting(false);
      setCopiedOrderId(false);
      setPincodeMessage('');
      // Populate and retain user details from customer account
      if (user) {
        const uName = (user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user.username) || '';
        const uPhone = user.phone_number || user.profile?.phone_number || '';
        const uEmail = user.email || '';
        const uAddr = user.address || '';
        const uCity = user.city || '';
        const uState = user.state || '';
        const uPin = user.pincode || '';

        setFormData(prev => ({
          ...prev,
          name: uName || prev.name,
          phone: uPhone || prev.phone,
          email: uEmail || prev.email,
          address: uAddr || prev.address,
          city: uCity || prev.city,
          state: uState || prev.state,
          pincode: uPin || prev.pincode
        }));

        if (uPin && (uCity || uState)) {
          setPincodeDetected({ city: uCity, state: uState });
        }
      }
    } else {
      // Clean up on close so next open starts fresh
      setStep(1);
      setErrorMessage('');
      setIsSubmitting(false);
      setIsFetchingPincode(false);
      setPincodeDetected(null);
      setPincodeMessage('');
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePincodeChange = async (e) => {
    const rawVal = e.target.value;
    const cleanPin = rawVal.replace(/\D/g, '').slice(0, 6);
    setFormData(prev => ({ ...prev, pincode: cleanPin }));
    setPincodeMessage('');

    if (cleanPin.length === 6) {
      setIsFetchingPincode(true);
      try {
        const res = await fetchPincodeDetails(cleanPin);
        if (res && res.city && res.state) {
          setFormData(prev => ({
            ...prev,
            city: res.city,
            state: res.state
          }));
          setPincodeDetected(res);
          setPincodeMessage(`Location detected: ${res.city}, ${res.state}`);
        } else {
          setPincodeDetected(null);
          setPincodeMessage('Location not recognized. Please confirm City and State.');
        }
      } catch (err) {
        setPincodeDetected(null);
        setPincodeMessage('Could not fetch location details.');
      } finally {
        setIsFetchingPincode(false);
      }
    } else {
      setPincodeDetected(null);
      if (cleanPin.length > 0 && cleanPin.length < 6) {
        setPincodeMessage(`Enter 6 digits (${cleanPin.length}/6)`);
      }
    }
  };

  const handleCopyOrderId = (idToCopy) => {
    if (!idToCopy) return;
    try {
      navigator.clipboard.writeText(idToCopy);
      setCopiedOrderId(true);
      setTimeout(() => setCopiedOrderId(false), 2500);
    } catch (e) {}
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!cartItems || cartItems.length === 0) {
      setErrorMessage('Your cart is empty. Please add plants before placing an order.');
      return;
    }

    setErrorMessage('');
    setIsSubmitting(true);

    // Snapshot cart items and summary so confirmation screen retains exact purchase details
    const currentItems = cartItems.map(item => ({
      ...item,
      unitPrice: item.selectedPot?.price ?? item.price ?? item.unit_price ?? 0,
      potName: item.selectedPot?.name || item.pot_option || ''
    }));
    const currentSummary = {
      subtotal: summary?.subtotal ?? currentItems.reduce((acc, itm) => acc + Number(itm.unitPrice) * itm.quantity, 0),
      discountAmount: summary?.discountAmount ?? 0,
      shippingCost: summary?.shippingCost ?? (summary?.subtotal >= 499 ? 0 : 79),
      grandTotal: summary?.grandTotal ?? 0,
      appliedCoupon: summary?.appliedCoupon || ''
    };

    setOrderedItemsSnapshot(currentItems);
    setOrderSummarySnapshot(currentSummary);

    try {
      const payload = {
        customer: {
          ...formData,
          name: formData.name || (user ? (user.first_name ? `${user.first_name} ${user.last_name || ''}`.trim() : user.username) : ''),
          email: formData.email || user?.email || '',
          phone: formData.phone || user?.phone_number || '',
          id: user?.id,
          username: user?.username
        },
        items: currentItems,
        subtotal: currentSummary.subtotal,
        discount: currentSummary.discountAmount,
        shipping_fee: currentSummary.shippingCost,
        total: currentSummary.grandTotal,
        payment_method: formData.paymentMethod || 'upi'
      };

      const res = await submitOrder(payload);

      if (res && res.status === 'error') {
        setErrorMessage(res.message || 'Order could not be placed. Please check inventory stock.');
        setIsSubmitting(false);
        return;
      }

      const createdOrderId = res.orderId || res.order_number || (res.order && res.order.order_number) || 'EHAAT-DONE';
      setOrderId(createdOrderId);
      setPlacedOrder(res.order || {
        order_number: createdOrderId,
        items: currentItems,
        total_amount: currentSummary.grandTotal,
        shipping_address: `${formData.address}, ${formData.city}, ${formData.state} - ${formData.pincode}`
      });

      // Advance to Step 3: Success Confirmation
      setStep(3);

      // Trigger celebratory confetti
      try {
        confetti({
          particleCount: 110,
          spread: 80,
          origin: { y: 0.6 }
        });
      } catch (e) {}

      // Notify parent to clear cart in state and database
      if (onOrderSuccess) {
        onOrderSuccess(createdOrderId, res.order);
      }
    } catch (err) {
      console.error('Checkout error:', err);
      setErrorMessage(err.message || 'Unable to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContinueShopping = () => {
    setStep(1);
    setPlacedOrder(null);
    setOrderedItemsSnapshot([]);
    setOrderSummarySnapshot(null);
    onClose();
  };

  const handleViewOrdersClick = () => {
    setStep(1);
    setPlacedOrder(null);
    setOrderedItemsSnapshot([]);
    setOrderSummarySnapshot(null);
    if (onViewOrders) {
      onViewOrders();
    } else {
      onClose();
    }
  };

  const payableTotal = summary?.grandTotal ?? orderSummarySnapshot?.grandTotal ?? 0;

  return (
    <div className="modal-overlay" onClick={step === 3 ? handleContinueShopping : onClose}>
      <div 
        className="modal-card" 
        style={{ 
          maxWidth: step === 3 ? '640px' : '680px',
          maxHeight: '90vh',
          overflowY: 'auto'
        }} 
        onClick={e => e.stopPropagation()}
      >
        <button 
          className="modal-close-btn" 
          onClick={step === 3 ? handleContinueShopping : onClose}
          type="button"
          aria-label="Close"
        >
          <X size={20} />
        </button>

        {/* =========================================================================
            STEP 1: SHIPPING ADDRESS & CONTACT DETAILS
           ========================================================================= */}
        {step === 1 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: '#0A4C36',
                color: '#FFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800',
                fontSize: '0.9rem'
              }}>1</div>
              <div>
                <h3 style={{ fontSize: '1.25rem', color: '#172B24', margin: 0 }}>Shipping Address &amp; Contact</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748B' }}>Where should we deliver your fresh plants?</p>
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); setStep(2); }}>
              <div className="checkout-form-grid-2" style={{ gap: '14px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                    Full Name *
                  </label>
                  <input 
                    type="text" 
                    name="name" 
                    required
                    value={formData.name} 
                    onChange={handleChange}
                    placeholder="e.g. Sahil Sharma"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                    Phone Number *
                  </label>
                  <input 
                    type="tel" 
                    name="phone" 
                    required
                    value={formData.phone} 
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                  Email Address *
                </label>
                <input 
                  type="email" 
                  name="email" 
                  required
                  value={formData.email} 
                  onChange={handleChange}
                  placeholder="order updates will be sent here"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                  Street / House Address *
                </label>
                <input 
                  type="text" 
                  name="address" 
                  required
                  value={formData.address} 
                  onChange={handleChange}
                  placeholder="Flat/House no., Building, Street, Area"
                  style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                />
              </div>

              <div className="checkout-form-grid-3" style={{ gap: '14px', marginBottom: '22px' }}>
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                    <span>PIN Code *</span>
                    {isFetchingPincode && (
                      <span style={{ fontSize: '0.72rem', color: '#0A4C36', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <RefreshCw size={11} className="itmu-spin" /> Fetching...
                      </span>
                    )}
                  </label>
                  <input 
                    type="text" 
                    name="pincode" 
                    required
                    maxLength={6}
                    value={formData.pincode} 
                    onChange={handlePincodeChange}
                    placeholder="6-digit PIN"
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '8px',
                      border: pincodeDetected ? '1.5px solid #00B566' : '1.5px solid #CBD5E1',
                      fontSize: '0.9rem',
                      background: pincodeDetected ? '#F4FBF7' : '#FFFFFF'
                    }}
                  />
                  {pincodeDetected && (
                    <div style={{
                      marginTop: 4,
                      fontSize: '0.72rem',
                      color: '#0A4C36',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      fontWeight: 600
                    }}>
                      <CheckCircle size={12} color="#00B566" />
                      <span>{pincodeDetected.city}, {pincodeDetected.state}</span>
                    </div>
                  )}
                  {!pincodeDetected && pincodeMessage && (
                    <div style={{ marginTop: 4, fontSize: '0.72rem', color: '#64748B' }}>
                      {pincodeMessage}
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                    City *
                  </label>
                  <input 
                    type="text" 
                    name="city" 
                    required
                    value={formData.city} 
                    onChange={handleChange}
                    placeholder="City / District"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: '#475569', marginBottom: '4px' }}>
                    State *
                  </label>
                  <input 
                    type="text" 
                    name="state" 
                    required
                    value={formData.state} 
                    onChange={handleChange}
                    placeholder="State"
                    style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #CBD5E1', fontSize: '0.9rem' }}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                className="btn-primary" 
                style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: '0.95rem' }}
              >
                <span>Continue to Payment • ₹{payableTotal}</span>
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        )}

        {/* =========================================================================
            STEP 2: PAYMENT METHOD & REVIEW
           ========================================================================= */}
        {step === 2 && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                background: '#0A4C36',
                color: '#FFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '800',
                fontSize: '0.9rem'
              }}>2</div>
              <div>
                <h3 style={{ fontSize: '1.25rem', color: '#172B24', margin: 0 }}>Select Payment Method</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748B' }}>Choose your preferred payment method</p>
              </div>
            </div>

            {errorMessage && (
              <div style={{
                color: '#DC2626',
                backgroundColor: '#FEE2E2',
                border: '1.5px solid #FCA5A5',
                padding: '12px 14px',
                borderRadius: '8px',
                marginBottom: '16px',
                fontSize: '0.88rem',
                fontWeight: '600'
              }}>
                ⚠️ {errorMessage}
              </div>
            )}

            <form onSubmit={handlePlaceOrder}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px',
                  borderRadius: '10px',
                  border: formData.paymentMethod === 'upi' ? '2px solid #0A4C36' : '1.5px solid #CBD5E1',
                  background: formData.paymentMethod === 'upi' ? '#EBF5F0' : '#FFF',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}>
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="upi"
                    checked={formData.paymentMethod === 'upi'}
                    onChange={handleChange}
                  />
                  <Smartphone size={22} style={{ color: '#0A4C36' }} />
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#172B24' }}>UPI (Google Pay, PhonePe, Paytm, BHIM)</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Instant zero-fee secure payment</div>
                  </div>
                </label>

                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px',
                  borderRadius: '10px',
                  border: formData.paymentMethod === 'card' ? '2px solid #0A4C36' : '1.5px solid #CBD5E1',
                  background: formData.paymentMethod === 'card' ? '#EBF5F0' : '#FFF',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}>
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="card"
                    checked={formData.paymentMethod === 'card'}
                    onChange={handleChange}
                  />
                  <CreditCard size={22} style={{ color: '#0A4C36' }} />
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#172B24' }}>Credit / Debit Card</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Visa, Mastercard, RuPay, Amex</div>
                  </div>
                </label>

                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '14px',
                  borderRadius: '10px',
                  border: formData.paymentMethod === 'cod' ? '2px solid #0A4C36' : '1.5px solid #CBD5E1',
                  background: formData.paymentMethod === 'cod' ? '#EBF5F0' : '#FFF',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}>
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value="cod"
                    checked={formData.paymentMethod === 'cod'}
                    onChange={handleChange}
                  />
                  <Banknote size={22} style={{ color: '#0A4C36' }} />
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '0.95rem', color: '#172B24' }}>Cash On Delivery (COD)</div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>Pay cash upon plant delivery</div>
                  </div>
                </label>
              </div>

              {/* Order Summary Recap */}
              <div style={{ background: '#F8FAF9', border: '1px solid #E2E8F0', padding: '14px 16px', borderRadius: '10px', marginBottom: '20px', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#64748B' }}>
                  <span>Total Items in Cart:</span>
                  <strong style={{ color: '#172B24' }}>{cartItems.reduce((a, b) => a + (b.quantity || 1), 0)} items</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#64748B' }}>
                  <span>Subtotal:</span>
                  <strong style={{ color: '#172B24' }}>₹{summary?.subtotal ?? payableTotal}</strong>
                </div>
                {Number(summary?.discountAmount) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#00B566', fontWeight: '700' }}>
                    <span>Discount ({summary?.appliedCoupon || 'PROMO'}):</span>
                    <span>-₹{summary.discountAmount}</span>
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#64748B' }}>
                  <span>Shipping Fee:</span>
                  <strong style={{ color: summary?.shippingCost === 0 ? '#00B566' : '#172B24' }}>
                    {summary?.shippingCost === 0 ? 'FREE' : `₹${summary?.shippingCost}`}
                  </strong>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: '800',
                  color: '#0A4C36',
                  fontSize: '1.1rem',
                  borderTop: '1.5px solid #CBD5E1',
                  paddingTop: '8px',
                  marginTop: '4px'
                }}>
                  <span>Final Amount Payable:</span>
                  <span>₹{payableTotal}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  type="button" 
                  className="btn-secondary" 
                  onClick={() => setStep(1)} 
                  disabled={isSubmitting}
                  style={{ padding: '10px 18px' }}
                >
                  Back
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  disabled={isSubmitting}
                  style={{ flex: 1, justifyContent: 'center', padding: '12px', fontSize: '0.98rem' }}
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw size={18} className="itmu-spin" />
                      <span>Securing Order...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      <span>Place Order Now • ₹{payableTotal}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* =========================================================================
            STEP 3: ORDER PLACED SUCCESSFULLY (REDESIGNED RICH POPUP)
           ========================================================================= */}
        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            {/* Animated Success Badge */}
            <div style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: '#DCFCE7',
              color: '#15803D',
              border: '4px solid #BBF7D0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px'
            }}>
              <CheckCircle size={40} />
            </div>

            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0A4C36', margin: '0 0 6px 0' }}>
              Order Placed Successfully! 🎉
            </h2>
            <p style={{ color: '#64748B', fontSize: '0.88rem', margin: '0 0 16px 0' }}>
              Thank you for shopping with <strong>ITMU E-Haat</strong>! Your plants are being carefully prepped.
            </p>

            {/* Unique Order ID Badge */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#EBF5F0',
              border: '1px solid #CADFD4',
              borderRadius: '999px',
              padding: '6px 16px',
              marginBottom: '20px'
            }}>
              <span style={{ fontSize: '0.78rem', color: '#527867', fontWeight: 600 }}>Order ID:</span>
              <strong style={{ fontFamily: 'monospace', fontSize: '0.98rem', color: '#0A4C36' }}>
                {orderId || placedOrder?.order_number}
              </strong>
              <button
                type="button"
                onClick={() => handleCopyOrderId(orderId || placedOrder?.order_number)}
                title="Copy Order ID"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: copiedOrderId ? '#16A34A' : '#527867',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                {copiedOrderId ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>

            {/* ================= ORDERED PRODUCTS LIST ================= */}
            <div style={{
              textAlign: 'left',
              background: '#FFFFFF',
              border: '1.5px solid #E2E8F0',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '16px'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: '#527867',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                marginBottom: '12px'
              }}>
                <Package size={15} />
                <span>Ordered Plants &amp; Items ({(orderedItemsSnapshot || []).length})</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '180px', overflowY: 'auto' }}>
                {(orderedItemsSnapshot || []).map((item, idx) => {
                  const itemPrice = Number(item.unitPrice ?? item.price ?? 0);
                  const itemTotal = itemPrice * (item.quantity || 1);
                  return (
                    <div 
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px 10px',
                        borderRadius: '8px',
                        background: '#F8FAF9',
                        border: '1px solid #EEF4F0'
                      }}
                    >
                      <img 
                        src={item.image || '/images/placeholder_plant.png'} 
                        alt={item.name}
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                          background: '#E2E8F0',
                          flexShrink: 0
                        }}
                        onError={(e) => { e.currentTarget.src = '/images/placeholder_plant.png'; }}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#172B24', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.name}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: '#64748B' }}>
                          {item.potName ? <span style={{ color: '#0A4C36', fontWeight: 600 }}>{item.potName}</span> : 'Standard'}
                          {' • '}Qty: <strong>{item.quantity}</strong>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontSize: '0.75rem', color: '#64748B' }}>₹{itemPrice} ea</div>
                        <div style={{ fontWeight: 800, fontSize: '0.92rem', color: '#0A4C36' }}>₹{itemTotal}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ================= DELIVERY & PAYMENT SUMMARY ================= */}
            <div style={{
              background: '#F8FAF9',
              border: '1px solid #E2E8F0',
              borderRadius: '12px',
              padding: '16px',
              textAlign: 'left',
              fontSize: '0.84rem',
              marginBottom: '20px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={14} /> Delivery Address:
                </span>
                <span style={{ fontWeight: 600, color: '#172B24', textAlign: 'right', maxWidth: '65%' }}>
                  {formData.address}, {formData.city}, {formData.state} ({formData.pincode})
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748B', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={14} /> Estimated Delivery:
                </span>
                <strong style={{ color: '#00B566' }}>Within 3-4 Business Days</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: '#64748B' }}>Payment Method:</span>
                <span style={{ fontWeight: 600, color: '#172B24' }}>
                  {formData.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : formData.paymentMethod === 'card' ? 'Credit / Debit Card' : 'UPI (Paid)'}
                </span>
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderTop: '1.5px solid #CBD5E1',
                paddingTop: '10px',
                marginTop: '6px',
                fontWeight: 800,
                fontSize: '1.05rem',
                color: '#0A4C36'
              }}>
                <span>Total Amount Paid:</span>
                <span>₹{orderSummarySnapshot?.grandTotal ?? payableTotal}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button 
                type="button"
                className="btn-secondary" 
                onClick={handleViewOrdersClick}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '11px 18px',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                <Package size={16} />
                <span>View in My Orders</span>
              </button>

              <button 
                type="button"
                className="btn-primary" 
                onClick={handleContinueShopping}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '11px 22px',
                  borderRadius: '8px',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer'
                }}
              >
                <ShoppingBag size={16} />
                <span>Continue Shopping</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
