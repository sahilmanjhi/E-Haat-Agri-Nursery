import React, { useEffect, useState, useCallback } from 'react';
import { ArrowRight, Settings as SettingsIcon } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import {
  SETTINGS_CARDS,
  SectionBackHeader,
  InlineStatusBanner,
  SettingsConfirmModal
} from '../components/settings/SettingsShared';
import {
  GeneralStorePanel,
  AdminProfilePanel,
  SecurityAccessPanel,
  InventoryConfigPanel,
  NotificationPreferencesPanel
} from '../components/settings/SettingsConfigPanels';
import {
  CustomerControlsPanel,
  OrderConfigPanel,
  SecurityLogsPanel,
  SystemInfoPanel
} from '../components/settings/SettingsOperationsPanels';
import {
  fetchAdminSettings,
  updateAdminSettings,
  fetchAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  fetchAdminSessions,
  logoutOtherAdminSessions,
  lookupSettingsCustomer,
  blockOrUnblockCustomer,
  lookupSettingsOrder,
  cancelOrderFromSettings,
  updateOrderRefundStatus,
  fetchSecurityLogs,
  exportSecurityLogsCsv,
  fetchSystemInfo
} from '../services/api';

export default function AdminSettings({ onNavigate, onLogout }) {
  const [activeSection, setActiveSection] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Core store configuration state
  const [settingsData, setSettingsData] = useState(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  // Admin Profile & Security Sessions
  const [profileData, setProfileData] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [sessionsInfo, setSessionsInfo] = useState(null);
  const [loadingSessions, setLoadingSessions] = useState(false);

  // Customer Controls
  const [customerSearch, setCustomerSearch] = useState('');
  const [loadingCustomer, setLoadingCustomer] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [recentCustomers, setRecentCustomers] = useState([]);

  // Order Configuration & Cancellation
  const [orderSearch, setOrderSearch] = useState('');
  const [loadingOrder, setLoadingOrder] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);

  // Security Logs
  const [logs, setLogs] = useState([]);
  const [logActions, setLogActions] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logFilters, setLogFilters] = useState({
    search: '',
    action: 'all',
    dateFrom: '',
    dateTo: ''
  });

  // System Info
  const [systemInfo, setSystemInfo] = useState(null);
  const [loadingSystem, setLoadingSystem] = useState(false);

  // Confirmation modal state
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    danger: false,
    loading: false,
    onConfirm: null
  });

  const showFeedback = useCallback((type, message) => {
    setFeedback({ type, message });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadBaseData = useCallback(async () => {
    setLoadingSettings(true);
    const [cfgRes, profRes, sysRes] = await Promise.all([
      fetchAdminSettings(),
      fetchAdminProfile(),
      fetchSystemInfo()
    ]);
    if (cfgRes?.status === 'success') {
      setSettingsData(cfgRes.settings);
    } else if (cfgRes?.message) {
      showFeedback('error', cfgRes.message);
    }
    if (profRes?.status === 'success') setProfileData(profRes.profile);
    if (sysRes?.status === 'success') setSystemInfo(sysRes.system);
    setLoadingSettings(false);
  }, [showFeedback]);

  useEffect(() => {
    document.title = 'Settings | ITM E-Haat Admin';
    loadBaseData();
  }, [loadBaseData]);

  // Load section-specific live data when entering a section
  const loadSectionData = useCallback(async (sectionId) => {
    if (sectionId === 'profile') {
      setLoadingProfile(true);
      const res = await fetchAdminProfile();
      if (res?.status === 'success') setProfileData(res.profile);
      setLoadingProfile(false);
    } else if (sectionId === 'security') {
      setLoadingSessions(true);
      const res = await fetchAdminSessions();
      if (res?.status === 'success') setSessionsInfo(res.sessions_info);
      setLoadingSessions(false);
    } else if (sectionId === 'customers') {
      setLoadingCustomer(true);
      const res = await lookupSettingsCustomer('');
      if (res?.status === 'success') {
        setRecentCustomers(res.matches || []);
      }
      setLoadingCustomer(false);
    } else if (sectionId === 'orders') {
      setLoadingOrder(true);
      const res = await lookupSettingsOrder('');
      if (res?.status === 'success') {
        setRecentOrders(res.matches || []);
      }
      setLoadingOrder(false);
    } else if (sectionId === 'logs') {
      setLoadingLogs(true);
      const res = await fetchSecurityLogs(logFilters);
      if (res?.status === 'success') {
        setLogs(res.logs || []);
        setLogActions(res.actions || []);
      } else if (res?.message) {
        showFeedback('error', res.message);
      }
      setLoadingLogs(false);
    } else if (sectionId === 'system') {
      setLoadingSystem(true);
      const res = await fetchSystemInfo();
      if (res?.status === 'success') setSystemInfo(res.system);
      setLoadingSystem(false);
    }
  }, [logFilters, showFeedback]);

  const handleOpenSection = (sectionId) => {
    setFeedback(null);
    setActiveSection(sectionId);
    loadSectionData(sectionId);
  };

  const handleBackToGrid = () => {
    setFeedback(null);
    setActiveSection(null);
  };

  // Handlers
  const handleSaveSettings = async (payload) => {
    setSavingSettings(true);
    const res = await updateAdminSettings(payload);
    setSavingSettings(false);
    if (res?.status === 'success') {
      setSettingsData(res.settings);
      showFeedback('success', res.message || 'Settings saved successfully.');
    } else {
      showFeedback('error', res?.message || 'Unable to save settings.');
    }
  };

  const handleUpdateProfile = async (payload) => {
    setSavingProfile(true);
    const res = await updateAdminProfile(payload);
    setSavingProfile(false);
    if (res?.status === 'success') {
      setProfileData(res.profile);
      showFeedback('success', res.message || 'Admin profile updated.');
    } else {
      showFeedback('error', res?.message || 'Unable to update admin profile.');
    }
  };

  const handleRequestChangePassword = (pwPayload, onSuccessReset) => {
    setConfirmState({
      open: true,
      title: 'Confirm Password Change',
      message: 'Are you sure you want to update your administrator password? Your new password will take effect immediately.',
      confirmLabel: 'Change Password',
      danger: false,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        const res = await changeAdminPassword(pwPayload);
        setConfirmState((prev) => ({ ...prev, open: false, loading: false }));
        if (res?.status === 'success') {
          onSuccessReset?.();
          showFeedback('success', res.message || 'Password updated successfully.');
        } else {
          showFeedback('error', res?.message || 'Failed to change password.');
        }
      }
    });
  };

  const handleRequestLogoutOthers = () => {
    setConfirmState({
      open: true,
      title: 'Logout from Other Sessions?',
      message: 'This will terminate all other active admin server sessions and invalidate older authentication tokens while keeping your current session signed in.',
      confirmLabel: 'Logout Other Sessions',
      danger: true,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        const res = await logoutOtherAdminSessions();
        setConfirmState((prev) => ({ ...prev, open: false, loading: false }));
        if (res?.status === 'success') {
          showFeedback('success', res.message);
          loadSectionData('security');
        } else {
          showFeedback('error', res?.message || 'Failed to revoke other sessions.');
        }
      }
    });
  };

  const handleSearchCustomer = async (q) => {
    setCustomerSearch(q);
    setLoadingCustomer(true);
    const res = await lookupSettingsCustomer(q);
    setLoadingCustomer(false);
    if (res?.status === 'success') {
      setRecentCustomers(res.matches || []);
      if (res.customer) {
        setSelectedCustomer(res.customer);
      } else if (q.trim() && (!res.matches || res.matches.length === 0)) {
        setSelectedCustomer(null);
        showFeedback('error', `No customer found matching "${q}".`);
      }
    } else {
      showFeedback('error', res?.message || 'Unable to search customer.');
    }
  };

  const handleRequestBlockToggle = (cust, action, reason) => {
    const isBlocking = action === 'block';
    setConfirmState({
      open: true,
      title: isBlocking ? `Block Customer #${cust.id}?` : `Unblock Customer #${cust.id}?`,
      message: isBlocking
        ? `Blocking "${cust.name}" will immediately disable their login and block new order placement. All customer details and order history will remain preserved.`
        : `Unblocking "${cust.name}" will restore their ability to sign in and place new orders.`,
      confirmLabel: isBlocking ? 'Block Customer' : 'Unblock Customer',
      danger: isBlocking,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        const res = await blockOrUnblockCustomer(cust.id, { action, reason });
        setConfirmState((prev) => ({ ...prev, open: false, loading: false }));
        if (res?.status === 'success') {
          setSelectedCustomer(res.customer);
          setRecentCustomers((prev) =>
            prev.map((item) => (item.id === res.customer.id ? { ...item, ...res.customer } : item))
          );
          showFeedback('success', res.message);
        } else {
          showFeedback('error', res?.message || 'Failed to update customer access.');
        }
      }
    });
  };

  const handleSearchOrder = async (q) => {
    setOrderSearch(q);
    setLoadingOrder(true);
    const res = await lookupSettingsOrder(q);
    setLoadingOrder(false);
    if (res?.status === 'success') {
      setRecentOrders(res.matches || []);
      if (res.order) {
        setSelectedOrder(res.order);
      } else if (q.trim() && (!res.matches || res.matches.length === 0)) {
        setSelectedOrder(null);
        showFeedback('error', `No order found matching "${q}".`);
      }
    } else {
      showFeedback('error', res?.message || 'Unable to search order.');
    }
  };

  const handleRequestCancelOrder = (order, reason, refundStatus) => {
    setConfirmState({
      open: true,
      title: `Cancel Order ${order.order_number}?`,
      message: `This will cancel order ${order.order_number} (₹${Number(order.total_amount || 0).toFixed(2)}), record the cancellation reason, set refund status to "${refundStatus}", and restore stock if enabled.`,
      confirmLabel: 'Confirm Cancellation',
      danger: true,
      loading: false,
      onConfirm: async () => {
        setConfirmState((prev) => ({ ...prev, loading: true }));
        const res = await cancelOrderFromSettings(order.order_number, {
          reason,
          refund_status: refundStatus
        });
        setConfirmState((prev) => ({ ...prev, open: false, loading: false }));
        if (res?.status === 'success') {
          setSelectedOrder(res.order);
          setRecentOrders((prev) =>
            prev.map((item) => (item.id === res.order.id ? res.order : item))
          );
          showFeedback(
            'success',
            `${res.message}${res.restored_units ? ` Restored ${res.restored_units} unit(s) to inventory.` : ''}`
          );
        } else {
          showFeedback('error', res?.message || 'Failed to cancel order.');
        }
      }
    });
  };

  const handleUpdateRefundStatus = async (orderNumber, refundStatus) => {
    const res = await updateOrderRefundStatus(orderNumber, refundStatus);
    if (res?.status === 'success') {
      setSelectedOrder(res.order);
      showFeedback('success', res.message);
    } else {
      showFeedback('error', res?.message || 'Failed to update refund status.');
    }
  };

  const handleFilterLogs = async () => {
    setLoadingLogs(true);
    const res = await fetchSecurityLogs(logFilters);
    setLoadingLogs(false);
    if (res?.status === 'success') {
      setLogs(res.logs || []);
      setLogActions(res.actions || []);
    } else {
      showFeedback('error', res?.message || 'Failed to fetch security logs.');
    }
  };

  const handleExportLogs = async () => {
    const res = await exportSecurityLogsCsv(logFilters);
    if (res?.status === 'error') {
      showFeedback('error', res.message);
    }
  };

  const getCardQuickMeta = (cardId) => {
    switch (cardId) {
      case 'general':
        return settingsData?.store_name || 'ITM E-Haat';
      case 'profile':
        return profileData?.email || profileData?.username || 'Admin Account';
      case 'security':
        return 'Password & Sessions';
      case 'customers':
        return 'Active / Blocked Controls';
      case 'orders':
        return settingsData?.allow_customer_cancellation ? 'Customer Cancel: ON' : 'Customer Cancel: OFF';
      case 'inventory':
        return `Threshold: ${settingsData?.low_stock_threshold ?? 5} units`;
      case 'notifications':
        return '6 Alert Channels';
      case 'logs':
        return systemInfo?.records_summary?.audit_logs != null
          ? `${systemInfo.records_summary.audit_logs} Logged Events`
          : 'Immutable Audit Trail';
      case 'system':
        return systemInfo?.database_status ? `DB: ${systemInfo.database_status}` : 'System Health';
      default:
        return '';
    }
  };

  const activeCardMeta = SETTINGS_CARDS.find((c) => c.id === activeSection) || null;

  return (
    <AdminLayout activeNav="settings" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="itmu-settings-container">
        <div className="itmu-breadcrumb-row">
          <button
            type="button"
            className="itmu-bc-link itmu-bc-btn"
            onClick={() => (onNavigate ? onNavigate('/admin/dashboard') : null)}
          >
            Dashboard
          </button>
          <span className="itmu-bc-slash">&gt;</span>
          {activeCardMeta ? (
            <>
              <button
                type="button"
                className="itmu-bc-link itmu-bc-btn"
                onClick={handleBackToGrid}
              >
                Settings
              </button>
              <span className="itmu-bc-slash">&gt;</span>
              <span className="itmu-bc-active">{activeCardMeta.title}</span>
            </>
          ) : (
            <span className="itmu-bc-active">Settings</span>
          )}
        </div>

        {/* Main Header Banner */}
        <section className="itmu-settings-header-card">
          <div className="itmu-settings-header-left">
            <div className="itmu-settings-title-row">
              <span className="itmu-settings-title-icon" aria-hidden="true">
                <SettingsIcon size={22} />
              </span>
              <h1 className="itmu-settings-page-title">Settings</h1>
              <span className="itmu-settings-count-pill">9 Categories</span>
            </div>
            <p className="itmu-settings-page-subtitle">
              Manage your store preferences, security, operations, and system configurations from one place.
            </p>
          </div>
          {settingsData?.store_name && (
            <div className="itmu-settings-header-meta">
              <span className="itmu-settings-info-k">Active Store</span>
              <strong className="itmu-settings-info-v">{settingsData.store_name}</strong>
            </div>
          )}
        </section>

        <InlineStatusBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

        {!activeSection ? (
          loadingSettings && !settingsData ? (
            <div className="itmu-settings-panel-card itmu-settings-loading-box">
              Loading store configurations...
            </div>
          ) : (
            <section className="itmu-settings-grid" aria-label="Admin Settings Categories">
              {SETTINGS_CARDS.map((card) => {
                const IconComp = card.icon;
                return (
                  <button
                    key={card.id}
                    type="button"
                    className="itmu-settings-cat-card"
                    onClick={() => handleOpenSection(card.id)}
                  >
                    <div className="itmu-settings-cat-top">
                      <span className="itmu-settings-cat-icon" aria-hidden="true">
                        <IconComp size={21} />
                      </span>
                      <span className="itmu-settings-cat-badge">{card.badge}</span>
                    </div>

                    <div className="itmu-settings-cat-body">
                      <h2 className="itmu-settings-cat-title">{card.title}</h2>
                      <p className="itmu-settings-cat-desc">{card.description}</p>
                    </div>

                    <div className="itmu-settings-cat-footer">
                      <span className="itmu-settings-cat-meta">{getCardQuickMeta(card.id)}</span>
                      <span className="itmu-settings-cat-cta">
                        <span>Open</span>
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </section>
          )
        ) : (
          <div className="itmu-settings-detail-view">
            <SectionBackHeader
              icon={activeCardMeta.icon}
              title={activeCardMeta.title}
              description={activeCardMeta.description}
              onBack={handleBackToGrid}
            />

            {activeSection === 'general' && (
              <GeneralStorePanel
                settings={settingsData}
                saving={savingSettings}
                onSave={handleSaveSettings}
                onShowFeedback={showFeedback}
              />
            )}

            {activeSection === 'profile' && (
              <AdminProfilePanel
                profile={profileData}
                loading={loadingProfile}
                saving={savingProfile}
                onUpdateProfile={handleUpdateProfile}
                onGoToPassword={() => handleOpenSection('security')}
                onShowFeedback={showFeedback}
              />
            )}

            {activeSection === 'security' && (
              <SecurityAccessPanel
                sessionsInfo={sessionsInfo}
                loadingSessions={loadingSessions}
                onRefreshSessions={() => loadSectionData('security')}
                onRequestChangePassword={handleRequestChangePassword}
                onRequestLogoutOthers={handleRequestLogoutOthers}
                onShowFeedback={showFeedback}
              />
            )}

            {activeSection === 'customers' && (
              <CustomerControlsPanel
                customerSearch={customerSearch}
                onChangeSearch={setCustomerSearch}
                onSearchCustomer={handleSearchCustomer}
                loadingCustomer={loadingCustomer}
                selectedCustomer={selectedCustomer}
                recentMatches={recentCustomers}
                onSelectMatch={(id) => handleSearchCustomer(id)}
                onRequestBlockToggle={handleRequestBlockToggle}
                onShowFeedback={showFeedback}
              />
            )}

            {activeSection === 'orders' && (
              <OrderConfigPanel
                settings={settingsData}
                saving={savingSettings}
                onSavePolicy={handleSaveSettings}
                orderSearch={orderSearch}
                onChangeOrderSearch={setOrderSearch}
                onSearchOrder={handleSearchOrder}
                loadingOrder={loadingOrder}
                selectedOrder={selectedOrder}
                recentOrders={recentOrders}
                onSelectOrder={(num) => handleSearchOrder(num)}
                onRequestCancelOrder={handleRequestCancelOrder}
                onUpdateRefundStatus={handleUpdateRefundStatus}
                onShowFeedback={showFeedback}
              />
            )}

            {activeSection === 'inventory' && (
              <InventoryConfigPanel
                settings={settingsData}
                saving={savingSettings}
                onSave={handleSaveSettings}
                onShowFeedback={showFeedback}
              />
            )}

            {activeSection === 'notifications' && (
              <NotificationPreferencesPanel
                settings={settingsData}
                saving={savingSettings}
                onSave={handleSaveSettings}
              />
            )}

            {activeSection === 'logs' && (
              <SecurityLogsPanel
                logs={logs}
                actionsList={logActions}
                loading={loadingLogs}
                filters={logFilters}
                onChangeFilters={setLogFilters}
                onApplyFilters={handleFilterLogs}
                onExportCsv={handleExportLogs}
              />
            )}

            {activeSection === 'system' && (
              <SystemInfoPanel
                systemInfo={systemInfo}
                loading={loadingSystem}
                onRefresh={() => loadSectionData('system')}
              />
            )}
          </div>
        )}

        <SettingsConfirmModal
          open={confirmState.open}
          title={confirmState.title}
          message={confirmState.message}
          confirmLabel={confirmState.confirmLabel}
          danger={confirmState.danger}
          loading={confirmState.loading}
          onConfirm={confirmState.onConfirm}
          onCancel={() => setConfirmState((p) => ({ ...p, open: false }))}
        />
      </div>
    </AdminLayout>
  );
}
