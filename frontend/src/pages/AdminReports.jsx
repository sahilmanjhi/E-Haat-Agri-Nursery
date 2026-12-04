import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  XCircle,
  Clock,
  IndianRupee,
  CreditCard,
  Download,
  Printer,
  RefreshCw,
  Search,
  FileSpreadsheet,
  FileText,
  X
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import {
  fetchAdminReports,
  exportAdminReportsFile,
  recordAdminStockLoss
} from '../services/api';
import {
  formatINR,
  SalesReportTab,
  OrderReportTab,
  ProductPerformanceTab,
  InventoryReportTab,
  CustomerReportTab,
  PaymentReportTab
} from '../components/reports/ReportsTabPanels';

const DATE_PRESETS = [
  { id: 'today', label: 'Today' },
  { id: 'last_7_days', label: 'Last 7 Days' },
  { id: 'this_month', label: 'This Month' },
  { id: 'last_month', label: 'Last Month' },
  { id: 'all', label: 'All Time' },
  { id: 'custom', label: 'Custom Range' }
];

const REPORT_TABS = [
  { id: 'sales', label: 'Sales Reports', icon: TrendingUp },
  { id: 'orders', label: 'Order Reports', icon: ShoppingBag },
  { id: 'products', label: 'Product Performance', icon: BarChart3 },
  { id: 'inventory', label: 'Inventory Reports', icon: Package },
  { id: 'customers', label: 'Customer Reports', icon: Users },
  { id: 'payments', label: 'Payment Reports', icon: CreditCard }
];

export default function AdminReports({ onNavigate, onLogout }) {
  const [preset, setPreset] = useState('this_month');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [activeTab, setActiveTab] = useState('sales');
  const [searchTerm, setSearchTerm] = useState('');

  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Damaged / Dead Plant modal
  const [lossModalOpen, setLossModalOpen] = useState(false);
  const [lossForm, setLossForm] = useState({
    product_id: '',
    movement_type: 'damaged',
    quantity: 1,
    notes: ''
  });
  const [savingLoss, setSavingLoss] = useState(false);

  const loadReports = useCallback(
    async ({ isManual = false, nextPreset = preset, from = dateFrom, to = dateTo } = {}) => {
      if (isManual) setRefreshing(true);
      else setLoading(true);
      setError('');

      const res = await fetchAdminReports({ preset: nextPreset, dateFrom: from, dateTo: to });
      if (res && res.status === 'success') {
        setReportData(res);
      } else {
        setError(res?.message || 'Unable to load reports from database.');
      }

      setLoading(false);
      setRefreshing(false);
    },
    [preset, dateFrom, dateTo]
  );

  useEffect(() => {
    document.title = 'Reports & Analytics | ITMU E-Haat Admin';
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    const handleSync = () => loadReports({ isManual: true });
    window.addEventListener('ehaat_data_changed', handleSync);
    return () => window.removeEventListener('ehaat_data_changed', handleSync);
  }, [loadReports]);

  const handlePresetClick = (id) => {
    setPreset(id);
    if (id !== 'custom') {
      loadReports({ isManual: true, nextPreset: id, from: '', to: '' });
    }
  };

  const handleCustomApply = (e) => {
    e.preventDefault();
    if (!dateFrom && !dateTo) {
      setError('Please select at least a start or end date for Custom Range.');
      return;
    }
    loadReports({ isManual: true, nextPreset: 'custom', from: dateFrom, to: dateTo });
  };

  const handleExportExcel = async () => {
    setExporting(true);
    const res = await exportAdminReportsFile({ preset, dateFrom, dateTo }, 'excel');
    setExporting(false);
    if (res?.status === 'error') {
      setToast({ type: 'error', message: res.message });
    } else {
      setToast({ type: 'success', message: 'Excel report downloaded successfully.' });
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleOpenLossModal = () => {
    const firstProd = reportData?.inventory?.current_stock?.[0];
    setLossForm({
      product_id: firstProd ? String(firstProd.id) : '',
      movement_type: 'damaged',
      quantity: 1,
      notes: ''
    });
    setLossModalOpen(true);
  };

  const handleSubmitStockLoss = async (e) => {
    e.preventDefault();
    if (!lossForm.product_id) {
      setToast({ type: 'error', message: 'Please select a product.' });
      return;
    }
    if (Number(lossForm.quantity) <= 0) {
      setToast({ type: 'error', message: 'Quantity must be at least 1.' });
      return;
    }
    if (!lossForm.notes.trim()) {
      setToast({ type: 'error', message: 'Please enter a reason/notes for the plant loss record.' });
      return;
    }
    setSavingLoss(true);
    const res = await recordAdminStockLoss({
      product_id: Number(lossForm.product_id),
      movement_type: lossForm.movement_type,
      quantity: Number(lossForm.quantity),
      notes: lossForm.notes.trim()
    });
    setSavingLoss(false);
    if (res?.status === 'success') {
      setLossModalOpen(false);
      setToast({ type: 'success', message: res.message });
      loadReports({ isManual: true });
    } else {
      setToast({ type: 'error', message: res?.message || 'Unable to save plant loss record.' });
    }
  };

  const overview = reportData?.overview || {};
  const filtersMeta = reportData?.filters || {};

  const summaryCards = [
    {
      label: 'Total Revenue',
      value: formatINR(overview.total_revenue),
      subtext: 'Paid completed orders',
      icon: IndianRupee,
      tone: 'green'
    },
    {
      label: 'Total Orders',
      value: overview.total_orders ?? 0,
      subtext: 'All orders in range',
      icon: ShoppingBag,
      tone: 'blue'
    },
    {
      label: 'Total Customers',
      value: overview.total_customers ?? 0,
      subtext: 'Registered accounts',
      icon: Users,
      tone: 'green'
    },
    {
      label: 'Total Products Sold',
      value: overview.total_products_sold ?? 0,
      subtext: 'Excludes cancelled orders',
      icon: Package,
      tone: 'green'
    },
    {
      label: 'Cancelled Orders',
      value: overview.cancelled_orders ?? 0,
      subtext: 'Preserved for reporting',
      icon: XCircle,
      tone: 'red'
    },
    {
      label: 'Pending Payments',
      value: formatINR(overview.pending_payments),
      subtext: `${overview.pending_payments_count ?? 0} pending transaction(s)`,
      icon: Clock,
      tone: 'amber'
    }
  ];

  return (
    <AdminLayout
      activeNav="reports"
      onNavigate={onNavigate}
      onLogout={onLogout}
      headerActions={
        <div className="itmu-reports-header-actions">
          <button
            type="button"
            className="itmu-btn-outline"
            onClick={() => loadReports({ isManual: true })}
            disabled={refreshing}
          >
            <RefreshCw size={15} className={refreshing ? 'itmu-spin' : ''} />
            <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            className="itmu-btn-outline"
            onClick={handleExportExcel}
            disabled={exporting || loading}
          >
            <FileSpreadsheet size={15} />
            <span>{exporting ? 'Exporting...' : 'Export Excel'}</span>
          </button>
          <button
            type="button"
            className="itmu-btn-outline"
            onClick={handlePrintPdf}
            title="Save or export report as PDF"
          >
            <FileText size={15} />
            <span>Export PDF</span>
          </button>
          <button
            type="button"
            className="itmu-btn-primary"
            onClick={handlePrintPdf}
          >
            <Printer size={15} />
            <span>Print</span>
          </button>
        </div>
      }
    >
      <div className="itmu-reports-container">
        <div className="itmu-breadcrumb-row itmu-no-print">
          <button
            type="button"
            className="itmu-bc-link itmu-bc-btn"
            onClick={() => (onNavigate ? onNavigate('/admin/dashboard') : null)}
          >
            Dashboard
          </button>
          <span className="itmu-bc-slash">&gt;</span>
          <span className="itmu-bc-active">Reports &amp; Analytics</span>
        </div>

        {/* Hero Banner */}
        <section className="itmu-reports-hero-card">
          <div>
            <div className="itmu-reports-title-row">
              <span className="itmu-reports-title-icon" aria-hidden="true">
                <BarChart3 size={22} />
              </span>
              <h1>Reports &amp; Analytics</h1>
              <span className="itmu-reports-range-pill">
                {filtersMeta.date_from && filtersMeta.date_to
                  ? `${filtersMeta.date_from} → ${filtersMeta.date_to}`
                  : DATE_PRESETS.find((d) => d.id === preset)?.label || 'Live Data'}
              </span>
            </div>
            <p className="itmu-reports-subtitle">
              Real-time sales revenue, order fulfillment, product performance, inventory movements, customer activity, and payment ledger aggregated directly from the database.
            </p>
          </div>
        </section>

        {toast && (
          <div className={`itmu-settings-banner itmu-no-print ${toast.type === 'error' ? 'is-error' : 'is-success'}`}>
            <span>{toast.message}</span>
            <button type="button" className="itmu-settings-banner-close" onClick={() => setToast(null)}>
              <X size={14} />
            </button>
          </div>
        )}

        {error && (
          <div className="itmu-settings-banner is-error">
            <span>{error}</span>
          </div>
        )}

        {/* Filter & Search Toolbar */}
        <section className="itmu-reports-toolbar itmu-no-print">
          <div className="itmu-reports-presets">
            {DATE_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`itmu-reports-preset-btn ${preset === p.id ? 'is-active' : ''}`}
                onClick={() => handlePresetClick(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="itmu-reports-search-wrap">
            <Search size={15} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products, orders, customers, transactions..."
            />
          </div>
        </section>

        {preset === 'custom' && (
          <form className="itmu-reports-custom-form itmu-no-print" onSubmit={handleCustomApply}>
            <div className="itmu-reports-date-field">
              <label htmlFor="rep-from">From Date</label>
              <input id="rep-from" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
            </div>
            <div className="itmu-reports-date-field">
              <label htmlFor="rep-to">To Date</label>
              <input id="rep-to" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
            </div>
            <button type="submit" className="itmu-settings-save-btn">
              Apply Date Range
            </button>
          </form>
        )}

        {/* 1. Overview KPI Cards */}
        <section className="itmu-reports-kpi-grid">
          {summaryCards.map((card, idx) => {
            const IconComp = card.icon;
            return (
              <div key={idx} className="itmu-reports-kpi-card">
                <div className="itmu-reports-kpi-top">
                  <span className="itmu-reports-kpi-label">{card.label}</span>
                  <span className={`itmu-reports-kpi-icon is-${card.tone}`}>
                    <IconComp size={18} />
                  </span>
                </div>
                <div className="itmu-reports-kpi-val">{loading && !reportData ? '—' : card.value}</div>
                <div className="itmu-reports-kpi-sub">{card.subtext}</div>
              </div>
            );
          })}
        </section>

        {/* Report Section Tabs */}
        <nav className="itmu-reports-tabs itmu-no-print" aria-label="Report Sections">
          {REPORT_TABS.map((t) => {
            const IconComp = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                className={`itmu-reports-tab-btn ${activeTab === t.id ? 'is-active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                <IconComp size={16} />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        {loading && !reportData ? (
          <div className="itmu-reports-card" style={{ textAlign: 'center', padding: '48px 20px', color: '#4B6A5E', fontWeight: 600 }}>
            Aggregating live database reports...
          </div>
        ) : (
          <div className="itmu-reports-tab-body">
            {activeTab === 'sales' && (
              <SalesReportTab sales={reportData?.sales} searchTerm={searchTerm} />
            )}
            {activeTab === 'orders' && (
              <OrderReportTab orders={reportData?.orders} searchTerm={searchTerm} />
            )}
            {activeTab === 'products' && (
              <ProductPerformanceTab products={reportData?.products} searchTerm={searchTerm} />
            )}
            {activeTab === 'inventory' && (
              <InventoryReportTab
                inventory={reportData?.inventory}
                searchTerm={searchTerm}
                onOpenLossModal={handleOpenLossModal}
              />
            )}
            {activeTab === 'customers' && (
              <CustomerReportTab customers={reportData?.customers} searchTerm={searchTerm} />
            )}
            {activeTab === 'payments' && (
              <PaymentReportTab payments={reportData?.payments} searchTerm={searchTerm} />
            )}
          </div>
        )}

        {/* Record Damaged / Dead Plant Modal */}
        {lossModalOpen && (
          <div className="itmu-settings-modal-backdrop itmu-no-print" onClick={() => setLossModalOpen(false)}>
            <form
              className="itmu-settings-modal-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmitStockLoss}
            >
              <h3 className="itmu-settings-modal-title" style={{ marginBottom: 12 }}>
                Record Damaged / Dead Plant Stock Loss
              </h3>
              <div className="itmu-settings-stack" style={{ gap: 12 }}>
                <div className="itmu-settings-field">
                  <label htmlFor="loss-product">Product *</label>
                  <select
                    id="loss-product"
                    value={lossForm.product_id}
                    onChange={(e) => setLossForm((p) => ({ ...p, product_id: e.target.value }))}
                    required
                  >
                    {(reportData?.inventory?.current_stock || []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (Stock: {p.quantity})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="itmu-settings-form-grid">
                  <div className="itmu-settings-field">
                    <label htmlFor="loss-type">Record Type *</label>
                    <select
                      id="loss-type"
                      value={lossForm.movement_type}
                      onChange={(e) => setLossForm((p) => ({ ...p, movement_type: e.target.value }))}
                    >
                      <option value="damaged">Damaged Plant</option>
                      <option value="dead">Dead Plant</option>
                    </select>
                  </div>
                  <div className="itmu-settings-field">
                    <label htmlFor="loss-qty">Quantity *</label>
                    <input
                      id="loss-qty"
                      type="number"
                      min="1"
                      value={lossForm.quantity}
                      onChange={(e) => setLossForm((p) => ({ ...p, quantity: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="itmu-settings-field">
                  <label htmlFor="loss-notes">Reason / Greenhouse Notes *</label>
                  <textarea
                    id="loss-notes"
                    rows={2}
                    value={lossForm.notes}
                    onChange={(e) => setLossForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="e.g. Leaf rot from transit moisture, wilted seedling"
                    required
                  />
                </div>
              </div>

              <div className="itmu-settings-modal-actions">
                <button type="button" className="itmu-btn-outline" onClick={() => setLossModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="itmu-btn-danger" disabled={savingLoss}>
                  {savingLoss ? 'Saving...' : 'Save Plant Loss Record'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
