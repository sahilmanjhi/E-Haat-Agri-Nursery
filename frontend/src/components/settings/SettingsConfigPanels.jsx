import React, { useState, useEffect } from 'react';
import {
  Save,
  KeyRound,
  LogOut,
  Eye,
  EyeOff,
  CheckCircle2,
  Shield,
  Clock,
  RefreshCw,
  ArrowRight
} from 'lucide-react';
import { SettingsToggleRow } from './SettingsShared';

export function GeneralStorePanel({ settings, saving, onSave, onShowFeedback }) {
  const [form, setForm] = useState({
    store_name: '',
    store_email: '',
    contact_number: '',
    business_address: '',
    store_description: ''
  });

  useEffect(() => {
    if (settings) {
      setForm({
        store_name: settings.store_name || '',
        store_email: settings.store_email || '',
        contact_number: settings.contact_number || '',
        business_address: settings.business_address || '',
        store_description: settings.store_description || ''
      });
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.store_name.trim()) {
      onShowFeedback('error', 'Store Name is required.');
      return;
    }
    if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(form.store_email.trim())) {
      onShowFeedback('error', 'Please enter a valid Store Email address.');
      return;
    }
    onSave({ ...form, section: 'General & Store Information' });
  };

  return (
    <form className="itmu-settings-panel-card" onSubmit={handleSubmit}>
      <div className="itmu-settings-form-grid">
        <div className="itmu-settings-field">
          <label htmlFor="st-store-name">Store Name *</label>
          <input
            id="st-store-name"
            type="text"
            value={form.store_name}
            onChange={(e) => setForm((p) => ({ ...p, store_name: e.target.value }))}
            placeholder="e.g. ITM E-Haat"
            required
          />
        </div>

        <div className="itmu-settings-field">
          <label htmlFor="st-store-email">Store Email *</label>
          <input
            id="st-store-email"
            type="email"
            value={form.store_email}
            onChange={(e) => setForm((p) => ({ ...p, store_email: e.target.value }))}
            placeholder="support@itm-ehaat.in"
            required
          />
        </div>

        <div className="itmu-settings-field">
          <label htmlFor="st-contact-number">Contact Number</label>
          <input
            id="st-contact-number"
            type="text"
            value={form.contact_number}
            onChange={(e) => setForm((p) => ({ ...p, contact_number: e.target.value }))}
            placeholder="+91 751 2440056"
          />
        </div>

        <div className="itmu-settings-field itmu-settings-field--full">
          <label htmlFor="st-business-address">Business Address</label>
          <textarea
            id="st-business-address"
            rows={2}
            value={form.business_address}
            onChange={(e) => setForm((p) => ({ ...p, business_address: e.target.value }))}
            placeholder="Campus store & nursery location"
          />
        </div>

        <div className="itmu-settings-field itmu-settings-field--full">
          <label htmlFor="st-store-desc">Store Description</label>
          <textarea
            id="st-store-desc"
            rows={3}
            value={form.store_description}
            onChange={(e) => setForm((p) => ({ ...p, store_description: e.target.value }))}
            placeholder="Brief description of your store identity and botanical offerings"
          />
        </div>
      </div>

      <div className="itmu-settings-panel-footer">
        <span className="itmu-settings-meta-note">
          {settings?.updated_at ? `Last saved: ${settings.updated_at}` : 'Stored persistently in database'}
        </span>
        <button type="submit" className="itmu-settings-save-btn" disabled={saving}>
          <Save size={16} />
          <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
        </button>
      </div>
    </form>
  );
}

export function AdminProfilePanel({ profile, loading, saving, onUpdateProfile, onGoToPassword, onShowFeedback }) {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    bio_location: ''
  });

  useEffect(() => {
    if (profile) {
      setForm({
        full_name: profile.full_name || '',
        email: profile.email || '',
        phone: profile.phone || '',
        bio_location: profile.bio_location || ''
      });
    }
  }, [profile]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.full_name.trim()) {
      onShowFeedback('error', 'Admin Name cannot be empty.');
      return;
    }
    if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(form.email.trim())) {
      onShowFeedback('error', 'Please enter a valid Email Address.');
      return;
    }
    onUpdateProfile(form);
  };

  if (loading && !profile) {
    return <div className="itmu-settings-panel-card itmu-settings-loading-box">Loading administrator profile...</div>;
  }

  return (
    <div className="itmu-settings-stack">
      <form className="itmu-settings-panel-card" onSubmit={handleSubmit}>
        <div className="itmu-settings-profile-summary">
          <div className="itmu-settings-avatar-chip">
            {(form.full_name || profile?.username || 'A').charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="itmu-settings-subhead">{profile?.full_name || profile?.username}</h3>
            <div className="itmu-settings-pill-row">
              <span className="itmu-settings-mint-pill">{profile?.role || 'Administrator'}</span>
              <span className="itmu-settings-neutral-pill">@{profile?.username}</span>
            </div>
          </div>
        </div>

        <div className="itmu-settings-form-grid">
          <div className="itmu-settings-field">
            <label htmlFor="prof-admin-name">Admin Name *</label>
            <input
              id="prof-admin-name"
              type="text"
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              required
            />
          </div>

          <div className="itmu-settings-field">
            <label htmlFor="prof-admin-email">Email Address *</label>
            <input
              id="prof-admin-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              required
            />
          </div>

          <div className="itmu-settings-field">
            <label htmlFor="prof-admin-phone">Phone Number</label>
            <input
              id="prof-admin-phone"
              type="text"
              value={form.phone}
              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
              placeholder="Optional contact number"
            />
          </div>

          <div className="itmu-settings-field">
            <label htmlFor="prof-admin-bio">Department / Profile Information</label>
            <input
              id="prof-admin-bio"
              type="text"
              value={form.bio_location}
              onChange={(e) => setForm((p) => ({ ...p, bio_location: e.target.value }))}
              placeholder="e.g. Store Operations Lead, ITM E-Haat"
            />
          </div>
        </div>

        <div className="itmu-settings-info-strip">
          <div>
            <span className="itmu-settings-info-k">Member Since</span>
            <strong className="itmu-settings-info-v">{profile?.date_joined || '—'}</strong>
          </div>
          <div>
            <span className="itmu-settings-info-k">Last Login</span>
            <strong className="itmu-settings-info-v">{profile?.last_login || 'Active Now'}</strong>
          </div>
        </div>

        <div className="itmu-settings-panel-footer">
          <button
            type="button"
            className="itmu-btn-outline"
            onClick={onGoToPassword}
          >
            <KeyRound size={15} />
            <span>Change Password</span>
            <ArrowRight size={14} />
          </button>

          <button type="submit" className="itmu-settings-save-btn" disabled={saving}>
            <Save size={16} />
            <span>{saving ? 'Updating Profile...' : 'Update Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function SecurityAccessPanel({
  sessionsInfo,
  loadingSessions,
  onRefreshSessions,
  onRequestChangePassword,
  onRequestLogoutOthers,
  onShowFeedback
}) {
  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [showPw, setShowPw] = useState(false);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!pwForm.current_password) {
      onShowFeedback('error', 'Please enter your current password for verification.');
      return;
    }
    if (pwForm.new_password.length < 6) {
      onShowFeedback('error', 'New password must be at least 6 characters long.');
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      onShowFeedback('error', 'New password and Confirm New Password do not match.');
      return;
    }
    onRequestChangePassword(pwForm, () =>
      setPwForm({ current_password: '', new_password: '', confirm_password: '' })
    );
  };

  return (
    <div className="itmu-settings-stack">
      <form className="itmu-settings-panel-card" onSubmit={handlePasswordSubmit}>
        <div className="itmu-settings-card-header-row">
          <div>
            <h3 className="itmu-settings-subhead">Change Administrator Password</h3>
            <p className="itmu-settings-subdesc">Verify your current password before setting a new credential.</p>
          </div>
          <button
            type="button"
            className="itmu-settings-text-btn"
            onClick={() => setShowPw((v) => !v)}
          >
            {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
            <span>{showPw ? 'Hide' : 'Show'} Passwords</span>
          </button>
        </div>

        <div className="itmu-settings-form-grid">
          <div className="itmu-settings-field itmu-settings-field--full">
            <label htmlFor="sec-curr-pw">Current Password Verification *</label>
            <input
              id="sec-curr-pw"
              type={showPw ? 'text' : 'password'}
              value={pwForm.current_password}
              onChange={(e) => setPwForm((p) => ({ ...p, current_password: e.target.value }))}
              placeholder="Enter current password"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="itmu-settings-field">
            <label htmlFor="sec-new-pw">New Password *</label>
            <input
              id="sec-new-pw"
              type={showPw ? 'text' : 'password'}
              value={pwForm.new_password}
              onChange={(e) => setPwForm((p) => ({ ...p, new_password: e.target.value }))}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              required
            />
          </div>

          <div className="itmu-settings-field">
            <label htmlFor="sec-conf-pw">Confirm New Password *</label>
            <input
              id="sec-conf-pw"
              type={showPw ? 'text' : 'password'}
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm((p) => ({ ...p, confirm_password: e.target.value }))}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        <div className="itmu-settings-panel-footer">
          <span className="itmu-settings-meta-note">Requires confirmation before updating password</span>
          <button type="submit" className="itmu-settings-save-btn">
            <KeyRound size={16} />
            <span>Update Password</span>
          </button>
        </div>
      </form>

      <div className="itmu-settings-panel-card">
        <div className="itmu-settings-card-header-row">
          <div>
            <h3 className="itmu-settings-subhead">Active Session Information</h3>
            <p className="itmu-settings-subdesc">Monitor your current authentication session and revoke access on other devices.</p>
          </div>
          <button
            type="button"
            className="itmu-btn-outline"
            onClick={onRefreshSessions}
            disabled={loadingSessions}
          >
            <RefreshCw size={14} className={loadingSessions ? 'itmu-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        <div className="itmu-settings-info-strip">
          <div>
            <span className="itmu-settings-info-k">Authentication Mechanism</span>
            <strong className="itmu-settings-info-v">{sessionsInfo?.auth_method || 'JWT Bearer + Django Session'}</strong>
          </div>
          <div>
            <span className="itmu-settings-info-k">Active Server Sessions</span>
            <strong className="itmu-settings-info-v">{sessionsInfo?.active_django_sessions ?? '—'}</strong>
          </div>
          <div>
            <span className="itmu-settings-info-k">Last Admin Login</span>
            <strong className="itmu-settings-info-v">{sessionsInfo?.last_login || '—'}</strong>
          </div>
          <div>
            <span className="itmu-settings-info-k">Token Cutoff</span>
            <strong className="itmu-settings-info-v">{sessionsInfo?.token_valid_after || 'Not revoked'}</strong>
          </div>
        </div>

        {Array.isArray(sessionsInfo?.sessions) && sessionsInfo.sessions.length > 0 && (
          <div className="itmu-settings-session-list">
            {sessionsInfo.sessions.map((s) => (
              <div key={s.id} className="itmu-settings-session-row">
                <div className="itmu-settings-session-left">
                  <Shield size={16} color="#047857" />
                  <span>Session <code>{s.id}</code></span>
                  {s.is_current && <span className="itmu-settings-mint-pill">Current Session</span>}
                </div>
                <span className="itmu-settings-meta-note">
                  <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                  Expires {s.expires_at}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="itmu-settings-panel-footer">
          <span className="itmu-settings-meta-note">
            Ends other Django sessions and invalidates previously issued Bearer tokens.
          </span>
          <button
            type="button"
            className="itmu-btn-outline itmu-settings-warn-btn"
            onClick={onRequestLogoutOthers}
          >
            <LogOut size={15} />
            <span>Logout from Other Sessions</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function InventoryConfigPanel({ settings, saving, onSave, onShowFeedback }) {
  const [form, setForm] = useState({
    low_stock_threshold: 5,
    enable_low_stock_notifications: true,
    enable_out_of_stock_notifications: true,
    prevent_negative_stock: true,
    stock_deduction_rule: 'on_order_placement',
    restore_stock_on_cancellation: true
  });

  useEffect(() => {
    if (settings) {
      setForm({
        low_stock_threshold: settings.low_stock_threshold ?? 5,
        enable_low_stock_notifications: Boolean(settings.enable_low_stock_notifications),
        enable_out_of_stock_notifications: Boolean(settings.enable_out_of_stock_notifications),
        prevent_negative_stock: Boolean(settings.prevent_negative_stock),
        stock_deduction_rule: settings.stock_deduction_rule || 'on_order_placement',
        restore_stock_on_cancellation: Boolean(settings.restore_stock_on_cancellation)
      });
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const thr = Number(form.low_stock_threshold);
    if (!Number.isInteger(thr) || thr < 0 || thr > 10000) {
      onShowFeedback('error', 'Low Stock Threshold must be a whole number between 0 and 10,000.');
      return;
    }
    onSave({ ...form, low_stock_threshold: thr, section: 'Inventory Configuration' });
  };

  return (
    <form className="itmu-settings-panel-card" onSubmit={handleSubmit}>
      <div className="itmu-settings-form-grid">
        <div className="itmu-settings-field">
          <label htmlFor="inv-threshold">Low Stock Threshold (Units) *</label>
          <input
            id="inv-threshold"
            type="number"
            min="0"
            max="10000"
            value={form.low_stock_threshold}
            onChange={(e) => setForm((p) => ({ ...p, low_stock_threshold: e.target.value }))}
            required
          />
        </div>

        <div className="itmu-settings-field">
          <label htmlFor="inv-deduction-rule">Stock Deduction Rules</label>
          <select
            id="inv-deduction-rule"
            value={form.stock_deduction_rule}
            onChange={(e) => setForm((p) => ({ ...p, stock_deduction_rule: e.target.value }))}
          >
            <option value="on_order_placement">Deduct immediately on Order Placement</option>
            <option value="on_order_confirmation">Deduct on Order Confirmation / Processing</option>
          </select>
        </div>
      </div>

      <div className="itmu-settings-toggle-list">
        <SettingsToggleRow
          id="inv-low-notif"
          label="Enable Low Stock Notifications"
          hint="Highlight products and raise alerts whenever available stock reaches or drops below threshold."
          checked={form.enable_low_stock_notifications}
          onChange={(v) => setForm((p) => ({ ...p, enable_low_stock_notifications: v }))}
        />
        <SettingsToggleRow
          id="inv-oos-notif"
          label="Enable Out-of-Stock Notifications"
          hint="Send administrative alerts whenever a catalog product reaches 0 units."
          checked={form.enable_out_of_stock_notifications}
          onChange={(v) => setForm((p) => ({ ...p, enable_out_of_stock_notifications: v }))}
        />
        <SettingsToggleRow
          id="inv-no-neg"
          label="Prevent Negative Stock"
          hint="Block checkout if requested quantity exceeds available inventory in the database."
          checked={form.prevent_negative_stock}
          onChange={(v) => setForm((p) => ({ ...p, prevent_negative_stock: v }))}
        />
        <SettingsToggleRow
          id="inv-restore-cancel"
          label="Stock Restoration Rules after Eligible Cancellations"
          hint="Automatically restore purchased item quantities back to inventory when an order is cancelled."
          checked={form.restore_stock_on_cancellation}
          onChange={(v) => setForm((p) => ({ ...p, restore_stock_on_cancellation: v }))}
        />
      </div>

      <div className="itmu-settings-panel-footer">
        <span className="itmu-settings-meta-note">Applied directly across checkout and cancellation workflows</span>
        <button type="submit" className="itmu-settings-save-btn" disabled={saving}>
          <Save size={16} />
          <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
        </button>
      </div>
    </form>
  );
}

export function NotificationPreferencesPanel({ settings, saving, onSave }) {
  const [form, setForm] = useState({
    notify_new_order: true,
    notify_low_stock: true,
    notify_out_of_stock: true,
    notify_customer_registration: true,
    notify_order_cancellation: true,
    notify_security_alerts: true
  });

  useEffect(() => {
    if (settings) {
      setForm({
        notify_new_order: Boolean(settings.notify_new_order),
        notify_low_stock: Boolean(settings.notify_low_stock),
        notify_out_of_stock: Boolean(settings.notify_out_of_stock),
        notify_customer_registration: Boolean(settings.notify_customer_registration),
        notify_order_cancellation: Boolean(settings.notify_order_cancellation),
        notify_security_alerts: Boolean(settings.notify_security_alerts)
      });
    }
  }, [settings]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, section: 'Notification Preferences' });
  };

  return (
    <form className="itmu-settings-panel-card" onSubmit={handleSubmit}>
      <div className="itmu-settings-toggle-list">
        <SettingsToggleRow
          id="notif-new-order"
          label="New Order Notifications"
          hint="Receive notifications whenever a customer places a new order."
          checked={form.notify_new_order}
          onChange={(v) => setForm((p) => ({ ...p, notify_new_order: v }))}
        />
        <SettingsToggleRow
          id="notif-low-stock"
          label="Low Stock Alerts"
          hint="Notify admin when product stock dips below the configured low-stock threshold."
          checked={form.notify_low_stock}
          onChange={(v) => setForm((p) => ({ ...p, notify_low_stock: v }))}
        />
        <SettingsToggleRow
          id="notif-out-of-stock"
          label="Out-of-Stock Alerts"
          hint="Notify admin when any product sells out completely."
          checked={form.notify_out_of_stock}
          onChange={(v) => setForm((p) => ({ ...p, notify_out_of_stock: v }))}
        />
        <SettingsToggleRow
          id="notif-cust-reg"
          label="Customer Registration Notifications"
          hint="Alert administrators when new customer accounts register on the storefront."
          checked={form.notify_customer_registration}
          onChange={(v) => setForm((p) => ({ ...p, notify_customer_registration: v }))}
        />
        <SettingsToggleRow
          id="notif-order-cancel"
          label="Order Cancellation Notifications"
          hint="Notify when an order is cancelled by an administrator or customer."
          checked={form.notify_order_cancellation}
          onChange={(v) => setForm((p) => ({ ...p, notify_order_cancellation: v }))}
        />
        <SettingsToggleRow
          id="notif-security"
          label="Security Notifications"
          hint="Alerts for password updates, session revocations, and customer access blocks."
          checked={form.notify_security_alerts}
          onChange={(v) => setForm((p) => ({ ...p, notify_security_alerts: v }))}
        />
      </div>

      <div className="itmu-settings-panel-footer">
        <span className="itmu-settings-meta-note">
          <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 4, color: '#047857' }} />
          Notification preferences persist in database
        </span>
        <button type="submit" className="itmu-settings-save-btn" disabled={saving}>
          <Save size={16} />
          <span>{saving ? 'Saving Changes...' : 'Save Changes'}</span>
        </button>
      </div>
    </form>
  );
}
