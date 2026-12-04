import React, { useState, useEffect } from 'react';
import {
  Search,
  UserX,
  UserCheck,
  ShoppingBag,
  Ban,
  Save,
  RefreshCw,
  Download,
  Lock,
  Database,
  Server,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { SettingsToggleRow } from './SettingsShared';

const ORDER_STATUS_KEYS = [
  'Pending',
  'Confirmed',
  'Processing',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

export function CustomerControlsPanel({
  customerSearch,
  onChangeSearch,
  onSearchCustomer,
  loadingCustomer,
  selectedCustomer,
  recentMatches,
  onSelectMatch,
  onRequestBlockToggle,
  onShowFeedback
}) {
  const [blockReason, setBlockReason] = useState('');

  useEffect(() => {
    setBlockReason('');
  }, [selectedCustomer?.id]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearchCustomer(customerSearch);
  };

  const handleBlockClick = () => {
    if (!selectedCustomer) return;
    if (!selectedCustomer.is_blocked && !blockReason.trim()) {
      onShowFeedback('error', 'Please enter a Block Reason before blocking this customer.');
      return;
    }
    onRequestBlockToggle(selectedCustomer, selectedCustomer.is_blocked ? 'unblock' : 'block', blockReason.trim());
  };

  return (
    <div className="itmu-settings-stack">
      <div className="itmu-settings-panel-card">
        <h3 className="itmu-settings-subhead">Lookup Customer Account</h3>
        <p className="itmu-settings-subdesc">
          Search by Customer ID (e.g. <code>4</code> or <code>#4</code>), name, email, or phone number to manage access without deleting customer records or order history.
        </p>

        <form className="itmu-settings-search-row" onSubmit={handleSearchSubmit}>
          <div className="itmu-settings-search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Enter Customer ID, email, or name..."
            />
          </div>
          <button type="submit" className="itmu-settings-save-btn" disabled={loadingCustomer}>
            {loadingCustomer ? 'Searching...' : 'Search Customer'}
          </button>
        </form>

        {Array.isArray(recentMatches) && recentMatches.length > 0 && (
          <div className="itmu-settings-chips-block">
            <span className="itmu-settings-chips-label">Matching / Recent Customers:</span>
            <div className="itmu-settings-chip-list">
              {recentMatches.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`itmu-settings-chip ${selectedCustomer?.id === c.id ? 'is-active' : ''} ${c.is_blocked ? 'is-blocked' : ''}`}
                  onClick={() => onSelectMatch(String(c.id))}
                >
                  <span>#{c.id} · {c.name}</span>
                  <span className={`itmu-settings-dot ${c.is_blocked ? 'is-red' : 'is-green'}`} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedCustomer && (
        <div className="itmu-settings-panel-card">
          <div className="itmu-settings-card-header-row">
            <div>
              <div className="itmu-settings-pill-row">
                <h3 className="itmu-settings-subhead" style={{ margin: 0 }}>{selectedCustomer.name}</h3>
                <span className="itmu-settings-neutral-pill">Customer ID: #{selectedCustomer.id}</span>
                <span className={`itmu-settings-status-pill ${selectedCustomer.is_blocked ? 'is-danger' : 'is-success'}`}>
                  {selectedCustomer.is_blocked ? 'Blocked' : 'Active'}
                </span>
              </div>
              <p className="itmu-settings-subdesc" style={{ marginTop: 6 }}>
                @{selectedCustomer.username} · {selectedCustomer.email} · {selectedCustomer.phone}
              </p>
            </div>
          </div>

          <div className="itmu-settings-info-strip">
            <div>
              <span className="itmu-settings-info-k">Joined Date</span>
              <strong className="itmu-settings-info-v">{selectedCustomer.date_joined}</strong>
            </div>
            <div>
              <span className="itmu-settings-info-k">Last Login</span>
              <strong className="itmu-settings-info-v">{selectedCustomer.last_login}</strong>
            </div>
            <div>
              <span className="itmu-settings-info-k">Total Orders</span>
              <strong className="itmu-settings-info-v">{selectedCustomer.orders_count}</strong>
            </div>
            <div>
              <span className="itmu-settings-info-k">Total Spent</span>
              <strong className="itmu-settings-info-v">₹{Number(selectedCustomer.total_spent || 0).toFixed(2)}</strong>
            </div>
          </div>

          {selectedCustomer.is_blocked && selectedCustomer.block_reason && (
            <div className="itmu-settings-alert-box is-danger">
              <strong>Current Block Reason:</strong> {selectedCustomer.block_reason}
              {selectedCustomer.blocked_at ? ` (Blocked on ${selectedCustomer.blocked_at})` : ''}
            </div>
          )}

          {!selectedCustomer.is_blocked && (
            <div className="itmu-settings-field" style={{ marginTop: 16 }}>
              <label htmlFor="cust-block-reason">Enter Block Reason *</label>
              <textarea
                id="cust-block-reason"
                rows={2}
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="State reason for blocking login and checkout access (required)"
              />
            </div>
          )}

          <div className="itmu-settings-panel-footer">
            <span className="itmu-settings-meta-note">
              {selectedCustomer.is_blocked
                ? 'Unblocking restores storefront sign-in and ordering access.'
                : 'Blocking disables login & new orders while preserving all customer data & order history.'}
            </span>
            {selectedCustomer.is_blocked ? (
              <button
                type="button"
                className="itmu-settings-save-btn"
                onClick={handleBlockClick}
              >
                <UserCheck size={16} />
                <span>Unblock Customer</span>
              </button>
            ) : (
              <button
                type="button"
                className="itmu-btn-danger"
                onClick={handleBlockClick}
              >
                <UserX size={16} />
                <span>Block Customer</span>
              </button>
            )}
          </div>

          <div className="itmu-settings-subsection">
            <h4 className="itmu-settings-subhead-sm">Customer Order History ({selectedCustomer.orders?.length || 0})</h4>
            {!selectedCustomer.orders || selectedCustomer.orders.length === 0 ? (
              <p className="itmu-settings-empty-note">This customer has not placed any orders yet.</p>
            ) : (
              <div className="itmu-settings-table-wrap">
                <table className="itmu-settings-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Refund</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedCustomer.orders.map((ord) => (
                      <tr key={ord.id}>
                        <td><code>{ord.order_number}</code></td>
                        <td>{ord.formatted_date}</td>
                        <td>{ord.items_count} item(s)</td>
                        <td>₹{Number(ord.total_amount || 0).toFixed(2)}</td>
                        <td>
                          <span className={`itmu-settings-status-pill ${ord.status === 'cancelled' ? 'is-danger' : 'is-success'}`}>
                            {ord.status_display}
                          </span>
                        </td>
                        <td>{ord.refund_status || 'Not Applicable'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function OrderConfigPanel({
  settings,
  saving,
  onSavePolicy,
  orderSearch,
  onChangeOrderSearch,
  onSearchOrder,
  loadingOrder,
  selectedOrder,
  recentOrders,
  onSelectOrder,
  onRequestCancelOrder,
  onUpdateRefundStatus,
  onShowFeedback
}) {
  const [policy, setPolicy] = useState({
    allow_customer_cancellation: true,
    allow_admin_cancellation: true,
    require_cancellation_reason: true,
    notify_order_cancellation: true,
    allowed_status_transitions: {}
  });
  const [cancelReason, setCancelReason] = useState('');
  const [refundStatus, setRefundStatus] = useState('Pending');

  useEffect(() => {
    if (settings) {
      setPolicy({
        allow_customer_cancellation: Boolean(settings.allow_customer_cancellation),
        allow_admin_cancellation: Boolean(settings.allow_admin_cancellation),
        require_cancellation_reason: Boolean(settings.require_cancellation_reason),
        notify_order_cancellation: Boolean(settings.notify_order_cancellation),
        allowed_status_transitions: settings.allowed_status_transitions || {}
      });
    }
  }, [settings]);

  useEffect(() => {
    setCancelReason('');
    setRefundStatus(
      selectedOrder?.refund_status && selectedOrder.refund_status !== 'Not Applicable'
        ? selectedOrder.refund_status
        : 'Pending'
    );
  }, [selectedOrder?.id]);

  const toggleTransition = (fromStatus, toStatus) => {
    setPolicy((prev) => {
      const currentTargets = prev.allowed_status_transitions?.[fromStatus] || [];
      const exists = currentTargets.includes(toStatus);
      const nextTargets = exists
        ? currentTargets.filter((s) => s !== toStatus)
        : [...currentTargets, toStatus];
      return {
        ...prev,
        allowed_status_transitions: {
          ...prev.allowed_status_transitions,
          [fromStatus]: nextTargets
        }
      };
    });
  };

  const handleSavePolicy = (e) => {
    e.preventDefault();
    onSavePolicy({ ...policy, section: 'Order Configuration' });
  };

  const handleCancelOrderClick = () => {
    if (!selectedOrder) return;
    if (!cancelReason.trim()) {
      onShowFeedback('error', 'Please enter a mandatory Cancellation Reason.');
      return;
    }
    onRequestCancelOrder(selectedOrder, cancelReason.trim(), refundStatus);
  };

  const isOrderCancelled = (selectedOrder?.status || '').toLowerCase() === 'cancelled';

  return (
    <div className="itmu-settings-stack">
      <form className="itmu-settings-panel-card" onSubmit={handleSavePolicy}>
        <h3 className="itmu-settings-subhead">Order Rules &amp; Cancellation Policies</h3>
        <p className="itmu-settings-subdesc">
          Control who can cancel orders, enforce cancellation reasons, and configure allowed status workflow transitions.
        </p>

        <div className="itmu-settings-toggle-list">
          <SettingsToggleRow
            id="ord-cust-cancel"
            label="Enable Customer Order Cancellation"
            hint="Allow customers to cancel eligible orders prior to Out for Delivery / Delivered."
            checked={policy.allow_customer_cancellation}
            onChange={(v) => setPolicy((p) => ({ ...p, allow_customer_cancellation: v }))}
          />
          <SettingsToggleRow
            id="ord-admin-cancel"
            label="Allow Admin to Cancel Orders"
            hint="Permit administrators to cancel orders from Order Management and Settings."
            checked={policy.allow_admin_cancellation}
            onChange={(v) => setPolicy((p) => ({ ...p, allow_admin_cancellation: v }))}
          />
          <SettingsToggleRow
            id="ord-req-reason"
            label="Require Cancellation Reason"
            hint="Mandate a documented reason before processing any order cancellation."
            checked={policy.require_cancellation_reason}
            onChange={(v) => setPolicy((p) => ({ ...p, require_cancellation_reason: v }))}
          />
          <SettingsToggleRow
            id="ord-cancel-notif"
            label="Order Cancellation Notifications"
            hint="Enable system and admin alerts when any order is cancelled."
            checked={policy.notify_order_cancellation}
            onChange={(v) => setPolicy((p) => ({ ...p, notify_order_cancellation: v }))}
          />
        </div>

        <div className="itmu-settings-subsection">
          <h4 className="itmu-settings-subhead-sm">Allowed Order Status Transitions</h4>
          <p className="itmu-settings-subdesc">Select which next statuses are allowed from each current order status.</p>
          <div className="itmu-settings-transitions-grid">
            {ORDER_STATUS_KEYS.filter((k) => k !== 'Delivered' && k !== 'Cancelled').map((fromKey) => (
              <div key={fromKey} className="itmu-settings-transition-card">
                <div className="itmu-settings-transition-from">From: <strong>{fromKey}</strong></div>
                <div className="itmu-settings-transition-targets">
                  {ORDER_STATUS_KEYS.filter((t) => t !== fromKey).map((toKey) => {
                    const checked = (policy.allowed_status_transitions?.[fromKey] || []).includes(toKey);
                    return (
                      <label key={toKey} className="itmu-settings-mini-check">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleTransition(fromKey, toKey)}
                        />
                        <span>{toKey}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="itmu-settings-panel-footer">
          <span className="itmu-settings-meta-note">
            Refund statuses tracked: Not Applicable, Pending, Initiated, Completed, Failed.
          </span>
          <button type="submit" className="itmu-settings-save-btn" disabled={saving}>
            <Save size={16} />
            <span>{saving ? 'Saving Rules...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>

      <div className="itmu-settings-panel-card">
        <h3 className="itmu-settings-subhead">Cancel Specific Order &amp; Refund Tracking</h3>
        <p className="itmu-settings-subdesc">
          Search by Order ID or Order Number to inspect details, track refund status, or cancel the order with stock restoration.
        </p>

        <form
          className="itmu-settings-search-row"
          onSubmit={(e) => {
            e.preventDefault();
            onSearchOrder(orderSearch);
          }}
        >
          <div className="itmu-settings-search-input-wrap">
            <ShoppingBag size={16} />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => onChangeOrderSearch(e.target.value)}
              placeholder="Enter Order ID (e.g. EHAAT-2026... or numeric ID)"
            />
          </div>
          <button type="submit" className="itmu-settings-save-btn" disabled={loadingOrder}>
            {loadingOrder ? 'Searching...' : 'Find Order'}
          </button>
        </form>

        {Array.isArray(recentOrders) && recentOrders.length > 0 && (
          <div className="itmu-settings-chips-block">
            <span className="itmu-settings-chips-label">Recent Orders:</span>
            <div className="itmu-settings-chip-list">
              {recentOrders.map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  className={`itmu-settings-chip ${selectedOrder?.id === ord.id ? 'is-active' : ''}`}
                  onClick={() => onSelectOrder(ord.order_number)}
                >
                  <span>{ord.order_number}</span>
                  <span className={`itmu-settings-dot ${ord.status === 'cancelled' ? 'is-red' : 'is-green'}`} />
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedOrder && (
          <div className="itmu-settings-order-box">
            <div className="itmu-settings-info-strip">
              <div>
                <span className="itmu-settings-info-k">Order ID</span>
                <strong className="itmu-settings-info-v">{selectedOrder.order_number}</strong>
              </div>
              <div>
                <span className="itmu-settings-info-k">Customer</span>
                <strong className="itmu-settings-info-v">{selectedOrder.customer_name}</strong>
              </div>
              <div>
                <span className="itmu-settings-info-k">Status</span>
                <strong className="itmu-settings-info-v">{selectedOrder.status_display}</strong>
              </div>
              <div>
                <span className="itmu-settings-info-k">Total Amount</span>
                <strong className="itmu-settings-info-v">₹{Number(selectedOrder.total_amount || 0).toFixed(2)}</strong>
              </div>
              <div>
                <span className="itmu-settings-info-k">Refund Status</span>
                <strong className="itmu-settings-info-v">{selectedOrder.refund_status || 'Not Applicable'}</strong>
              </div>
            </div>

            {selectedOrder.items && selectedOrder.items.length > 0 && (
              <div className="itmu-settings-table-wrap" style={{ marginTop: 12 }}>
                <table className="itmu-settings-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Unit Price</th>
                      <th>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>₹{Number(item.unit_price || 0).toFixed(2)}</td>
                        <td>₹{Number(item.subtotal || 0).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {isOrderCancelled ? (
              <div className="itmu-settings-subsection">
                <div className="itmu-settings-alert-box is-danger">
                  <strong>Order Already Cancelled:</strong> {selectedOrder.cancellation_reason || 'No reason recorded'}
                  {selectedOrder.cancelled_by ? ` — by ${selectedOrder.cancelled_by}` : ''}
                  {selectedOrder.cancelled_at ? ` (${selectedOrder.cancelled_at})` : ''}
                </div>
                <div className="itmu-settings-refund-row">
                  <div className="itmu-settings-field" style={{ flex: 1 }}>
                    <label htmlFor="ord-refund-edit">Update Refund Status</label>
                    <select
                      id="ord-refund-edit"
                      value={refundStatus}
                      onChange={(e) => setRefundStatus(e.target.value)}
                    >
                      <option value="Not Applicable">Not Applicable</option>
                      <option value="Pending">Pending</option>
                      <option value="Initiated">Initiated</option>
                      <option value="Completed">Completed</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    className="itmu-settings-save-btn"
                    onClick={() => onUpdateRefundStatus(selectedOrder.order_number, refundStatus)}
                  >
                    <Save size={15} />
                    <span>Save Refund Status</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="itmu-settings-subsection">
                <div className="itmu-settings-form-grid">
                  <div className="itmu-settings-field itmu-settings-field--full">
                    <label htmlFor="ord-cancel-reason">Mandatory Cancellation Reason *</label>
                    <textarea
                      id="ord-cancel-reason"
                      rows={2}
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Enter detailed reason for cancelling this order"
                    />
                  </div>
                  <div className="itmu-settings-field">
                    <label htmlFor="ord-refund-init">Initial Refund Status</label>
                    <select
                      id="ord-refund-init"
                      value={refundStatus}
                      onChange={(e) => setRefundStatus(e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Initiated">Initiated</option>
                      <option value="Completed">Completed</option>
                      <option value="Not Applicable">Not Applicable</option>
                    </select>
                  </div>
                </div>
                <div className="itmu-settings-panel-footer">
                  <span className="itmu-settings-meta-note">
                    {settings?.restore_stock_on_cancellation
                      ? 'Stock Restoration is ON: product quantities will automatically be restored.'
                      : 'Stock Restoration is OFF: order history will be preserved without modifying stock.'}
                  </span>
                  <button
                    type="button"
                    className="itmu-btn-danger"
                    disabled={!policy.allow_admin_cancellation}
                    onClick={handleCancelOrderClick}
                  >
                    <Ban size={15} />
                    <span>Cancel Order</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function SecurityLogsPanel({
  logs,
  actionsList,
  loading,
  filters,
  onChangeFilters,
  onApplyFilters,
  onExportCsv
}) {
  const actionClass = (action) => {
    const a = (action || '').toLowerCase();
    if (a.includes('block') || a.includes('cancel') || a.includes('delete')) return 'is-danger';
    if (a.includes('password') || a.includes('login')) return 'is-warn';
    return 'is-success';
  };

  return (
    <div className="itmu-settings-stack">
      <div className="itmu-settings-panel-card">
        <div className="itmu-settings-alert-box is-protected">
          <Lock size={16} />
          <span>
            <strong>Audit Protection Enabled:</strong> Security logs are immutable read-only records and cannot be edited or deleted through the admin interface.
          </span>
        </div>

        <form
          className="itmu-settings-log-filters"
          onSubmit={(e) => {
            e.preventDefault();
            onApplyFilters();
          }}
        >
          <div className="itmu-settings-search-input-wrap" style={{ flex: '1.4 1 210px' }}>
            <Search size={15} />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onChangeFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Search admin, action, record ID, details..."
            />
          </div>

          <select
            value={filters.action}
            onChange={(e) => onChangeFilters((f) => ({ ...f, action: e.target.value }))}
            aria-label="Filter by action"
          >
            <option value="all">All Actions</option>
            {(actionsList || []).map((act) => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>

          <input
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChangeFilters((f) => ({ ...f, dateFrom: e.target.value }))}
            aria-label="From date"
          />
          <input
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChangeFilters((f) => ({ ...f, dateTo: e.target.value }))}
            aria-label="To date"
          />

          <button type="submit" className="itmu-settings-save-btn" disabled={loading}>
            <RefreshCw size={14} className={loading ? 'itmu-spin' : ''} />
            <span>Filter</span>
          </button>

          <button type="button" className="itmu-btn-outline" onClick={onExportCsv}>
            <Download size={15} />
            <span>Export CSV</span>
          </button>
        </form>

        <div className="itmu-settings-table-wrap">
          <table className="itmu-settings-table">
            <thead>
              <tr>
                <th>Admin ID / Name</th>
                <th>Action Performed</th>
                <th>Affected Record ID</th>
                <th>Date and Time</th>
                <th>Action Details</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="itmu-settings-empty-cell">Loading audit trail...</td>
                </tr>
              ) : !logs || logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="itmu-settings-empty-cell">No activity log entries match the current filters.</td>
                </tr>
              ) : (
                logs.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <strong>{row.admin_name}</strong>
                      {row.admin_id !== null && row.admin_id !== undefined && (
                        <div className="itmu-settings-cell-sub">ID #{row.admin_id}</div>
                      )}
                    </td>
                    <td>
                      <span className={`itmu-settings-status-pill ${actionClass(row.action)}`}>
                        {row.action}
                      </span>
                    </td>
                    <td>
                      <code>{row.target_identifier || row.target_type || '—'}</code>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{row.created_at}</td>
                    <td>{row.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function SystemInfoPanel({ systemInfo, loading, onRefresh }) {
  const sys = systemInfo || {};
  const counts = sys.records_summary || {};
  const isDbConnected = sys.database_status === 'Connected';

  return (
    <div className="itmu-settings-stack">
      <div className="itmu-settings-panel-card">
        <div className="itmu-settings-card-header-row">
          <div>
            <h3 className="itmu-settings-subhead">Application &amp; Runtime Status</h3>
            <p className="itmu-settings-subdesc">Live health indicators and safe runtime configuration summary.</p>
          </div>
          <button type="button" className="itmu-btn-outline" onClick={onRefresh} disabled={loading}>
            <RefreshCw size={14} className={loading ? 'itmu-spin' : ''} />
            <span>Refresh Status</span>
          </button>
        </div>

        {loading && !systemInfo ? (
          <div className="itmu-settings-loading-box">Checking database and API health...</div>
        ) : (
          <>
            <div className="itmu-settings-sys-grid">
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Application Name</span>
                <strong className="itmu-settings-info-v">{sys.application_name || 'ITM E-Haat'}</strong>
              </div>
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Application Version</span>
                <strong className="itmu-settings-info-v">v{sys.application_version || '1.0.0'}</strong>
              </div>
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Database Connection Status</span>
                <div className="itmu-settings-pill-row">
                  <span className={`itmu-settings-status-pill ${isDbConnected ? 'is-success' : 'is-danger'}`}>
                    {isDbConnected ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                    <span>{sys.database_status || 'Unknown'}</span>
                  </span>
                  {sys.database_engine && <span className="itmu-settings-neutral-pill"><Database size={12} /> {sys.database_engine}</span>}
                </div>
              </div>
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Backend API Status</span>
                <span className="itmu-settings-status-pill is-success">
                  <Server size={13} />
                  <span>{sys.backend_api_status || 'Operational'}</span>
                </span>
              </div>
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Current Environment</span>
                <strong className="itmu-settings-info-v">{sys.environment || 'Development'}</strong>
              </div>
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Last Updated Information</span>
                <strong className="itmu-settings-info-v">{sys.last_updated || '—'}</strong>
              </div>
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Framework &amp; Python</span>
                <strong className="itmu-settings-info-v">Django {sys.django_version || '—'} · Python {sys.python_version || '—'}</strong>
              </div>
              <div className="itmu-settings-sys-item">
                <span className="itmu-settings-info-k">Server Timezone</span>
                <strong className="itmu-settings-info-v">{sys.timezone || 'Asia/Kolkata'}</strong>
              </div>
            </div>

            <div className="itmu-settings-subsection">
              <h4 className="itmu-settings-subhead-sm">Live Database Entity Counts</h4>
              <div className="itmu-settings-info-strip">
                <div>
                  <span className="itmu-settings-info-k">Products</span>
                  <strong className="itmu-settings-info-v">{counts.products ?? '—'}</strong>
                </div>
                <div>
                  <span className="itmu-settings-info-k">Categories</span>
                  <strong className="itmu-settings-info-v">{counts.categories ?? '—'}</strong>
                </div>
                <div>
                  <span className="itmu-settings-info-k">Orders</span>
                  <strong className="itmu-settings-info-v">{counts.orders ?? '—'}</strong>
                </div>
                <div>
                  <span className="itmu-settings-info-k">Customers</span>
                  <strong className="itmu-settings-info-v">{counts.customers ?? '—'}</strong>
                </div>
                <div>
                  <span className="itmu-settings-info-k">Security Logs</span>
                  <strong className="itmu-settings-info-v">{counts.audit_logs ?? '—'}</strong>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
