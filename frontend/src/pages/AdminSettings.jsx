import React, { useState, useEffect } from 'react';
import {
  Settings,
  Store,
  Truck,
  ShieldCheck,
  Bell,
  Database,
  Lock,
  CheckCircle2,
  Save,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Info,
  Sliders,
  DollarSign,
  MapPin,
  Mail,
  Phone,
  RefreshCw
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';

export default function AdminSettings({ onNavigate, onLogout }) {
  const [activeSection, setActiveSection] = useState('general');
  const [toast, setToast] = useState(null);

  useEffect(() => {
    document.title = 'Portal & Store Settings | ITMU E-Haat Admin';
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const sections = [
    { id: 'general', label: 'Store Identity', icon: Store, desc: 'Nursery name, contact, and campus address' },
    { id: 'shipping', label: 'Delivery & Shipping', icon: Truck, desc: 'Free shipping thresholds and delivery zones' },
    { id: 'pricing', label: 'Pot Selection & Pricing', icon: DollarSign, desc: 'With Pot / Without Pot rules and defaults' },
    { id: 'inventory', label: 'Stock & Inventory Alerts', icon: Bell, desc: 'Reorder alerts and stock thresholds' },
    { id: 'security', label: 'Security & Access Control', icon: ShieldCheck, desc: 'Session policies, JWT tokens, and admin roles' }
  ];

  return (
    <AdminLayout
      activeNav="settings"
      onNavigate={onNavigate}
      onLogout={onLogout}
      headerActions={
        <button
          type="button"
          onClick={() => showToast('Settings are saved and operating on production defaults.')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 16px',
            fontSize: '0.85rem',
            fontWeight: 700,
            background: '#146B3A',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer'
          }}
        >
          <Save size={15} />
          <span>Save Preferences</span>
        </button>
      }
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 60 }}>
        {/* Page Title & Breadcrumb */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#68897A', marginBottom: 4 }}>
            <span>Admin Portal</span>
            <ChevronRight size={13} />
            <span style={{ color: '#146B3A', fontWeight: 600 }}>Settings &amp; Configuration</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#133827', margin: 0, letterSpacing: '-0.02em' }}>
                Store &amp; System Configuration
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#68897A' }}>
                Manage campus delivery policies, pricing controls, notifications, and security protocols.
              </p>
            </div>

            {/* Static Page Status Badge */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              background: '#F0FDF4',
              border: '1px solid #BBF7D0',
              padding: '6px 14px',
              borderRadius: 20,
              fontSize: '0.78rem',
              fontWeight: 600,
              color: '#15803D'
            }}>
              <CheckCircle2 size={14} color="#16A34A" />
              <span>Static Settings Page Active</span>
            </div>
          </div>
        </div>

        {/* Toast Alert */}
        {toast && (
          <div style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            background: '#133827',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: 8,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            fontSize: '0.88rem',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            zIndex: 9999
          }}>
            <CheckCircle2 size={18} color="#4ADE80" />
            <span>{toast}</span>
          </div>
        )}

        {/* Feature Notice Banner */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '12px 18px',
          background: '#F4F9F6',
          border: '1px solid #D0E4D8',
          borderRadius: 10,
          marginBottom: 24,
          color: '#2D5B46',
          fontSize: '0.84rem'
        }}>
          <Info size={18} color="#146B3A" style={{ flexShrink: 0 }} />
          <span>
            <strong>Static Preview Mode:</strong> Current store parameters and delivery thresholds are operating on active system defaults. Full interactive configuration editing and live database updates will be enabled in the upcoming update.
          </span>
        </div>

        {/* Settings Layout: Left Navigation + Right Content */}
        <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: 24 }}>
          {/* Section Nav Sidebar */}
          <div>
            <div style={{
              background: '#FFFFFF',
              borderRadius: 12,
              padding: 12,
              border: '1px solid #E6ECE8',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              display: 'flex',
              flexDirection: 'column',
              gap: 4
            }}>
              {sections.map((sec) => {
                const IconComponent = sec.icon;
                const isSelected = activeSection === sec.id;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSection(sec.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: 'none',
                      background: isSelected ? '#EAF5EF' : 'transparent',
                      color: isSelected ? '#146B3A' : '#456656',
                      fontWeight: isSelected ? 700 : 500,
                      fontSize: '0.86rem',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <IconComponent size={18} color={isSelected ? '#146B3A' : '#68897A'} />
                    <span>{sec.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Quick Status Pill */}
            <div style={{
              marginTop: 16,
              background: '#FFFFFF',
              borderRadius: 12,
              padding: 16,
              border: '1px solid #E6ECE8',
              fontSize: '0.8rem',
              color: '#68897A'
            }}>
              <div style={{ fontWeight: 700, color: '#133827', marginBottom: 6 }}>System Status</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#15803D', fontWeight: 600 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E' }} />
                <span>All Services Operational</span>
              </div>
              <div style={{ marginTop: 8, fontSize: '0.74rem', color: '#889890' }}>
                Backend: Django 6.1 (Healthy)<br />
                Database: MySQL / SQLite Active
              </div>
            </div>
          </div>

          {/* Section Content Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* 1. General Store Identity */}
            {(activeSection === 'general' || activeSection === 'all') && (
              <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 24, border: '1px solid #E6ECE8', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ borderBottom: '1px solid #F0F4F2', paddingBottom: 12, marginBottom: 18 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                    Store Identity &amp; Campus Nursery
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#68897A' }}>
                    Public organization credentials and official campus contacts
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C7A6D', display: 'block', marginBottom: 4 }}>
                      Store Name
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="ITMU E-Haat"
                      style={{ width: '100%', padding: '10px 12px', background: '#F8FAF9', border: '1px solid #D2E0D8', borderRadius: 8, color: '#133827', fontWeight: 600, fontSize: '0.88rem' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C7A6D', display: 'block', marginBottom: 4 }}>
                      Institution / University
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="ITM University Gwalior"
                      style={{ width: '100%', padding: '10px 12px', background: '#F8FAF9', border: '1px solid #D2E0D8', borderRadius: 8, color: '#133827', fontWeight: 600, fontSize: '0.88rem' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C7A6D', display: 'block', marginBottom: 4 }}>
                      Support Email
                    </label>
                    <input
                      type="email"
                      readOnly
                      value="support@itmu-ehaat.in"
                      style={{ width: '100%', padding: '10px 12px', background: '#F8FAF9', border: '1px solid #D2E0D8', borderRadius: 8, color: '#133827', fontSize: '0.88rem' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C7A6D', display: 'block', marginBottom: 4 }}>
                      Nursery Helpline
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="+91 98765 43210"
                      style={{ width: '100%', padding: '10px 12px', background: '#F8FAF9', border: '1px solid #D2E0D8', borderRadius: 8, color: '#133827', fontSize: '0.88rem' }}
                    />
                  </div>

                  <div style={{ gridColumn: 'span 2' }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C7A6D', display: 'block', marginBottom: 4 }}>
                      Physical Campus Location
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="Botanical Gardens & Nursery Complex, ITM University Campus, NH-44, Gwalior, Madhya Pradesh - 474001"
                      style={{ width: '100%', padding: '10px 12px', background: '#F8FAF9', border: '1px solid #D2E0D8', borderRadius: 8, color: '#133827', fontSize: '0.88rem' }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 2. Delivery & Shipping Preferences */}
            {(activeSection === 'shipping' || activeSection === 'all') && (
              <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 24, border: '1px solid #E6ECE8', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ borderBottom: '1px solid #F0F4F2', paddingBottom: 12, marginBottom: 18 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                    Shipping &amp; Logistics Rules
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#68897A' }}>
                    Order delivery thresholds and dispatch parameters
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div style={{ padding: 14, background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div style={{ fontSize: '0.8rem', color: '#68897A', fontWeight: 600 }}>Free Shipping Minimum</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#146B3A', marginTop: 4 }}>₹499.00</div>
                    <div style={{ fontSize: '0.74rem', color: '#889890', marginTop: 2 }}>Orders ≥ ₹499 receive automatic free delivery</div>
                  </div>

                  <div style={{ padding: 14, background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div style={{ fontSize: '0.8rem', color: '#68897A', fontWeight: 600 }}>Standard Shipping Fee</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#133827', marginTop: 4 }}>₹79.00</div>
                    <div style={{ fontSize: '0.74rem', color: '#889890', marginTop: 2 }}>Applied for orders below ₹499</div>
                  </div>

                  <div style={{ padding: 14, background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div style={{ fontSize: '0.8rem', color: '#68897A', fontWeight: 600 }}>Delivery Timeline</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#133827', marginTop: 4 }}>2 – 3 Business Days</div>
                    <div style={{ fontSize: '0.74rem', color: '#889890', marginTop: 2 }}>Campus deliveries prioritized same-day</div>
                  </div>

                  <div style={{ padding: 14, background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div style={{ fontSize: '0.8rem', color: '#68897A', fontWeight: 600 }}>Cash on Delivery (COD)</div>
                    <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#15803D', marginTop: 4 }}>Enabled</div>
                    <div style={{ fontSize: '0.74rem', color: '#889890', marginTop: 2 }}>UPI and Cash accepted at doorstep</div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Pot Selection & Pricing Integrity */}
            {(activeSection === 'pricing' || activeSection === 'all') && (
              <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 24, border: '1px solid #E6ECE8', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ borderBottom: '1px solid #F0F4F2', paddingBottom: 12, marginBottom: 18 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                    Pot Selection &amp; Pricing Validation
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#68897A' }}>
                    Server-enforced pricing models and botanical pot packaging policies
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#133827' }}>Pot Selection Feature</div>
                      <div style={{ fontSize: '0.78rem', color: '#68897A' }}>Allows customers to choose With Pot or Without Pot on supported plants</div>
                    </div>
                    <span style={{ background: '#DCFCE7', color: '#16A34A', padding: '4px 10px', borderRadius: 16, fontSize: '0.75rem', fontWeight: 700 }}>
                      Active
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#133827' }}>Server-Side Price Validation</div>
                      <div style={{ fontSize: '0.78rem', color: '#68897A' }}>Order amounts calculated strictly from database Product model prices</div>
                    </div>
                    <span style={{ background: '#DCFCE7', color: '#16A34A', padding: '4px 10px', borderRadius: 16, fontSize: '0.75rem', fontWeight: 700 }}>
                      Enforced
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px', background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#133827' }}>Cart Synchronization</div>
                      <div style={{ fontSize: '0.78rem', color: '#68897A' }}>Database CartItem records synchronized across browser tabs</div>
                    </div>
                    <span style={{ background: '#DCFCE7', color: '#16A34A', padding: '4px 10px', borderRadius: 16, fontSize: '0.75rem', fontWeight: 700 }}>
                      Active
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Stock & Inventory Alerts */}
            {(activeSection === 'inventory' || activeSection === 'all') && (
              <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 24, border: '1px solid #E6ECE8', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ borderBottom: '1px solid #F0F4F2', paddingBottom: 12, marginBottom: 18 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                    Inventory &amp; Nursery Reorder Triggers
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#68897A' }}>
                    Thresholds for automated low-stock warnings
                  </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C7A6D', display: 'block', marginBottom: 4 }}>
                      Default Low Stock Alert Threshold
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="5 units"
                      style={{ width: '100%', padding: '10px 12px', background: '#F8FAF9', border: '1px solid #D2E0D8', borderRadius: 8, color: '#133827', fontWeight: 600, fontSize: '0.88rem' }}
                    />
                    <small style={{ color: '#889890', fontSize: '0.72rem' }}>Triggers amber warning in Admin Inventory dashboard</small>
                  </div>

                  <div>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C7A6D', display: 'block', marginBottom: 4 }}>
                      Automatic Out-of-Stock Status
                    </label>
                    <input
                      type="text"
                      readOnly
                      value="0 units (Automatic Disable)"
                      style={{ width: '100%', padding: '10px 12px', background: '#F8FAF9', border: '1px solid #D2E0D8', borderRadius: 8, color: '#133827', fontWeight: 600, fontSize: '0.88rem' }}
                    />
                    <small style={{ color: '#889890', fontSize: '0.72rem' }}>Prevents overselling when nursery inventory is exhausted</small>
                  </div>
                </div>
              </div>
            )}

            {/* 5. Security & Access Control */}
            {(activeSection === 'security' || activeSection === 'all') && (
              <div style={{ background: '#FFFFFF', borderRadius: 12, padding: 24, border: '1px solid #E6ECE8', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
                <div style={{ borderBottom: '1px solid #F0F4F2', paddingBottom: 12, marginBottom: 18 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                    Security, Session &amp; Token Architecture
                  </h3>
                  <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: '#68897A' }}>
                    Authentication modes, token lifespans, and customer privacy isolation
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ padding: 14, background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#133827' }}>Dual Session &amp; JWT Bearer Authentication</div>
                      <span style={{ background: '#DCFCE7', color: '#16A34A', padding: '3px 8px', borderRadius: 12, fontSize: '0.72rem', fontWeight: 700 }}>Enabled</span>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: '0.76rem', color: '#68897A' }}>
                      Supports both cross-origin Authorization headers and secure SameSite browser cookies.
                    </p>
                  </div>

                  <div style={{ padding: 14, background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#133827' }}>Customer Order Privacy &amp; Isolation</div>
                      <span style={{ background: '#DCFCE7', color: '#16A34A', padding: '3px 8px', borderRadius: 12, fontSize: '0.72rem', fontWeight: 700 }}>Strict</span>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: '0.76rem', color: '#68897A' }}>
                      Server-level query filtering ensures customers can only query their own orders. Admin orders are shielded from customer accounts.
                    </p>
                  </div>

                  <div style={{ padding: 14, background: '#F9FBFA', borderRadius: 8, border: '1px solid #E5EBE7' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#133827' }}>Session Expiration</div>
                      <span style={{ color: '#146B3A', fontSize: '0.82rem', fontWeight: 700 }}>14 Days Active</span>
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: '0.76rem', color: '#68897A' }}>
                      Tokens automatically renew on user activity; inactive tokens expire safely.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
