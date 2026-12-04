import React from 'react';
import {
  Store,
  User,
  ShieldCheck,
  Users,
  ShoppingBag,
  Package,
  Bell,
  ClipboardList,
  Monitor,
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  X
} from 'lucide-react';

export const SETTINGS_CARDS = [
  {
    id: 'general',
    title: 'General & Store Information',
    description: 'Manage your store identity and basic business information.',
    icon: Store,
    badge: 'Store Identity'
  },
  {
    id: 'profile',
    title: 'Admin Profile',
    description: 'Manage your administrator account details.',
    icon: User,
    badge: 'Account'
  },
  {
    id: 'security',
    title: 'Security & Access',
    description: 'Manage account security and administrative access.',
    icon: ShieldCheck,
    badge: 'Protection'
  },
  {
    id: 'customers',
    title: 'Customer Controls',
    description: 'Manage customer accounts and access permissions.',
    icon: Users,
    badge: 'Permissions'
  },
  {
    id: 'orders',
    title: 'Order Configuration',
    description: 'Configure order management and cancellation rules.',
    icon: ShoppingBag,
    badge: 'Order Rules'
  },
  {
    id: 'inventory',
    title: 'Inventory Configuration',
    description: 'Manage inventory preferences and stock alerts.',
    icon: Package,
    badge: 'Stock Rules'
  },
  {
    id: 'notifications',
    title: 'Notification Preferences',
    description: 'Control important store and administrative notifications.',
    icon: Bell,
    badge: 'Alerts'
  },
  {
    id: 'logs',
    title: 'Security Logs & Activity',
    description: 'Monitor important administrative activities and account actions.',
    icon: ClipboardList,
    badge: 'Audit Trail'
  },
  {
    id: 'system',
    title: 'System Information',
    description: 'View basic information about the store system.',
    icon: Monitor,
    badge: 'Diagnostics'
  }
];

export function SectionBackHeader({ icon: Icon, title, description, onBack }) {
  return (
    <div className="itmu-settings-detail-top">
      <button
        type="button"
        className="itmu-settings-back-btn"
        onClick={onBack}
      >
        <ArrowLeft size={16} />
        <span>Back to All Settings</span>
      </button>

      <div className="itmu-settings-detail-hero">
        <span className="itmu-settings-detail-icon" aria-hidden="true">
          <Icon size={22} />
        </span>
        <div>
          <h2 className="itmu-settings-detail-title">{title}</h2>
          <p className="itmu-settings-detail-desc">{description}</p>
        </div>
      </div>
    </div>
  );
}

export function SettingsToggleRow({ id, label, hint, checked, onChange, disabled = false }) {
  return (
    <label htmlFor={id} className={`itmu-settings-toggle-row ${disabled ? 'is-disabled' : ''}`}>
      <div className="itmu-settings-toggle-copy">
        <span className="itmu-settings-toggle-label">{label}</span>
        {hint && <span className="itmu-settings-toggle-hint">{hint}</span>}
      </div>
      <div className="itmu-settings-switch-wrap">
        <input
          id={id}
          type="checkbox"
          className="itmu-settings-switch-input"
          checked={Boolean(checked)}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="itmu-settings-switch-track" aria-hidden="true">
          <span className="itmu-settings-switch-thumb" />
        </span>
      </div>
    </label>
  );
}

export function InlineStatusBanner({ feedback, onDismiss }) {
  if (!feedback || !feedback.message) return null;
  const isError = feedback.type === 'error';
  return (
    <div
      className={`itmu-settings-banner ${isError ? 'is-error' : 'is-success'}`}
      role="status"
      aria-live="polite"
    >
      <div className="itmu-settings-banner-content">
        {isError ? <XCircle size={18} /> : <CheckCircle2 size={18} />}
        <span>{feedback.message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="itmu-settings-banner-close"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export function SettingsConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  loading = false,
  onConfirm,
  onCancel
}) {
  if (!open) return null;
  return (
    <div className="itmu-settings-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-confirm-title">
      <div className="itmu-settings-modal-card">
        <div className="itmu-settings-modal-head">
          <span className={`itmu-settings-modal-icon ${danger ? 'is-danger' : ''}`}>
            <AlertTriangle size={20} />
          </span>
          <div>
            <h3 id="settings-confirm-title" className="itmu-settings-modal-title">{title}</h3>
            <p className="itmu-settings-modal-msg">{message}</p>
          </div>
        </div>
        <div className="itmu-settings-modal-actions">
          <button
            type="button"
            className="itmu-btn-outline"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className={danger ? 'itmu-btn-danger' : 'itmu-settings-save-btn'}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
