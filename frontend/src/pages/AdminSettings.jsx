import React, { useEffect } from 'react';
import { ChevronRight } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';

export default function AdminSettings({ onNavigate, onLogout }) {
  useEffect(() => {
    document.title = 'Settings & Configuration | ITMU E-Haat Admin';
  }, []);

  return (
    <AdminLayout
      activeNav="settings"
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingBottom: 60 }}>
        {/* Page Title & Breadcrumb */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#68897A', marginBottom: 4 }}>
            <span>Admin Portal</span>
            <ChevronRight size={13} />
            <span style={{ color: '#146B3A', fontWeight: 600 }}>Settings &amp; Configuration</span>
          </div>
          <div>
            <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#133827', margin: 0, letterSpacing: '-0.02em' }}>
              Store &amp; System Configuration
            </h1>
            <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#68897A' }}>
              Manage campus delivery policies, pricing controls, notifications, and security protocols.
            </p>
          </div>
        </div>

        {/* Basic Section Container - Kept Completely Empty */}
        <div
          style={{
            background: '#FFFFFF',
            borderRadius: 12,
            border: '1px solid #E6ECE8',
            minHeight: 400,
            boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
          }}
        />
      </div>
    </AdminLayout>
  );
}
