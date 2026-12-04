import React, { useState } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Package,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Users,
  CreditCard,
  Clock,
  PlusCircle,
  Ban,
  ArrowUpDown
} from 'lucide-react';

export function formatINR(val) {
  const num = Number(val || 0);
  return `₹${num.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

export function ReportEmptyState({ message }) {
  return (
    <div className="itmu-reports-empty">
      <AlertTriangle size={22} />
      <span>{message || 'No matching database records found for this date range.'}</span>
    </div>
  );
}

function RevenueBarChart({ rows = [], valueKey = 'revenue', labelKey = 'period', formatVal = formatINR }) {
  if (!rows || rows.length === 0) {
    return <ReportEmptyState message="No revenue transactions recorded in this date range yet." />;
  }
  const maxVal = Math.max(...rows.map((r) => Number(r[valueKey] || 0)), 1);
  return (
    <div className="itmu-reports-chart-wrap" role="img" aria-label="Revenue trend chart">
      <div className="itmu-reports-bars">
        {rows.slice(-14).map((r, idx) => {
          const v = Number(r[valueKey] || 0);
          const pct = Math.max(4, Math.round((v / maxVal) * 100));
          return (
            <div key={idx} className="itmu-reports-bar-col" title={`${r[labelKey]}: ${formatVal(v)}`}>
              <span className="itmu-reports-bar-val">{formatVal(v)}</span>
              <div className="itmu-reports-bar-track">
                <div className="itmu-reports-bar-fill" style={{ height: `${pct}%` }} />
              </div>
              <span className="itmu-reports-bar-lbl">{r[labelKey]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SalesReportTab({ sales = {}, searchTerm = '' }) {
  const [granularity, setGranularity] = useState('daily');
  const q = searchTerm.trim().toLowerCase();

  const activeRows =
    granularity === 'weekly'
      ? sales.weekly_revenue || []
      : granularity === 'monthly'
      ? sales.monthly_revenue || []
      : sales.daily_revenue || [];

  const filtered = q
    ? activeRows.filter((r) => String(r.period || '').toLowerCase().includes(q))
    : activeRows;

  return (
    <div className="itmu-reports-stack">
      <div className="itmu-reports-mini-kpis">
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Collected (Paid) Revenue</span>
          <strong className="itmu-reports-v is-green">{formatINR(sales.paid_amount)}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Pending Payments</span>
          <strong className="itmu-reports-v is-amber">{formatINR(sales.pending_amount)}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Refunded / Voided</span>
          <strong className="itmu-reports-v is-red">{formatINR(sales.refunded_amount)}</strong>
        </div>
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <div>
            <h3>Revenue Trend ({granularity.charAt(0).toUpperCase() + granularity.slice(1)})</h3>
            <p>Calculated strictly from confirmed Paid transactions excluding cancelled orders.</p>
          </div>
          <div className="itmu-reports-seg">
            {['daily', 'weekly', 'monthly'].map((g) => (
              <button
                key={g}
                type="button"
                className={granularity === g ? 'is-active' : ''}
                onClick={() => setGranularity(g)}
              >
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </button>
            ))}
          </div>
        </div>
        <RevenueBarChart rows={filtered} />
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Sales Breakdown by Period</h3>
        </div>
        {filtered.length === 0 ? (
          <ReportEmptyState />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Paid Orders</th>
                  <th style={{ textAlign: 'right' }}>Paid Revenue</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row, i) => (
                  <tr key={i}>
                    <td><strong>{row.period}</strong></td>
                    <td>{row.orders}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#064E3B' }}>{formatINR(row.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function OrderReportTab({ orders = {}, searchTerm = '' }) {
  const q = searchTerm.trim().toLowerCase();
  const byStatus = orders.orders_by_status || [];
  const reasons = orders.cancellation_reasons || [];
  const cancelledList = (orders.cancelled_records || []).filter((c) =>
    !q ||
    (c.order_number || '').toLowerCase().includes(q) ||
    (c.customer_name || '').toLowerCase().includes(q) ||
    (c.cancellation_reason || '').toLowerCase().includes(q)
  );
  const trends = orders.order_trends || [];
  const totalCount = Math.max(1, Number(orders.total_orders || 0));

  return (
    <div className="itmu-reports-stack">
      <div className="itmu-reports-mini-kpis">
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Average Order Value</span>
          <strong className="itmu-reports-v is-green">{formatINR(orders.average_order_value)}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Completed Orders</span>
          <strong className="itmu-reports-v is-green">{orders.completed_orders ?? 0}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Cancelled Orders</span>
          <strong className="itmu-reports-v is-red">{orders.cancelled_orders ?? 0}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Active Non-Cancelled</span>
          <strong className="itmu-reports-v">{orders.active_orders ?? 0}</strong>
        </div>
      </div>

      <div className="itmu-reports-two-col">
        <div className="itmu-reports-card">
          <div className="itmu-reports-card-head">
            <h3>Orders by Status</h3>
          </div>
          {byStatus.length === 0 ? (
            <ReportEmptyState />
          ) : (
            <div className="itmu-reports-progress-list">
              {byStatus.map((st, idx) => {
                const pct = Math.round((st.count / totalCount) * 100);
                const isCancel = (st.status || '').toLowerCase() === 'cancelled';
                return (
                  <div key={idx} className="itmu-reports-progress-item">
                    <div className="itmu-reports-progress-top">
                      <strong>{st.status}</strong>
                      <span>{st.count} orders ({pct}%) · {formatINR(st.amount)}</span>
                    </div>
                    <div className="itmu-reports-progress-track">
                      <div
                        className={`itmu-reports-progress-fill ${isCancel ? 'is-red' : ''}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="itmu-reports-card">
          <div className="itmu-reports-card-head">
            <h3>Cancellation Reasons Summary</h3>
          </div>
          {reasons.length === 0 ? (
            <ReportEmptyState message="No cancelled orders in this date range." />
          ) : (
            <div className="itmu-reports-table-wrap">
              <table className="itmu-reports-table">
                <thead>
                  <tr>
                    <th>Reason</th>
                    <th>Count</th>
                    <th style={{ textAlign: 'right' }}>Order Value</th>
                  </tr>
                </thead>
                <tbody>
                  {reasons.map((r, i) => (
                    <tr key={i}>
                      <td><strong>{r.reason}</strong></td>
                      <td>{r.count}</td>
                      <td style={{ textAlign: 'right' }}>{formatINR(r.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Order Volume Trends (Daily)</h3>
        </div>
        <RevenueBarChart rows={trends} valueKey="total_orders" labelKey="period" formatVal={(v) => `${v}`} />
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Cancelled Order Records</h3>
        </div>
        {cancelledList.length === 0 ? (
          <ReportEmptyState message="No cancelled order records match the current filter." />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Cancellation Reason</th>
                  <th>Cancelled Date</th>
                  <th>Refund Status</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {cancelledList.map((c, idx) => (
                  <tr key={idx}>
                    <td><code>{c.order_number}</code></td>
                    <td>{c.customer_name}</td>
                    <td>{c.cancellation_reason}</td>
                    <td>{c.cancelled_at || '—'}</td>
                    <td><span className="itmu-reports-pill is-amber">{c.refund_status}</span></td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(c.total_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProductPerformanceTab({ products = {}, searchTerm = '' }) {
  const q = searchTerm.trim().toLowerCase();
  const filterProd = (list) =>
    !q
      ? list
      : list.filter(
          (p) =>
            (p.name || '').toLowerCase().includes(q) ||
            (p.category || '').toLowerCase().includes(q)
        );

  const best = filterProd(products.best_selling || []);
  const least = filterProd(products.least_selling || []);
  const allRows = filterProd(products.product_wise || []);
  const catRows = products.category_wise || [];

  return (
    <div className="itmu-reports-stack">
      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Category-wise Performance</h3>
        </div>
        {catRows.length === 0 ? (
          <ReportEmptyState />
        ) : (
          <div className="itmu-reports-progress-list">
            {catRows.map((cat, idx) => (
              <div key={idx} className="itmu-reports-progress-item">
                <div className="itmu-reports-progress-top">
                  <strong>{cat.category}</strong>
                  <span>{cat.units_sold} sold · {formatINR(cat.revenue)} ({cat.share_pct}%)</span>
                </div>
                <div className="itmu-reports-progress-track">
                  <div className="itmu-reports-progress-fill" style={{ width: `${Math.max(2, cat.share_pct)}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="itmu-reports-two-col">
        <div className="itmu-reports-card">
          <div className="itmu-reports-card-head">
            <h3>Best-Selling Products</h3>
          </div>
          {best.length === 0 ? (
            <ReportEmptyState message="No product sales recorded in this date range." />
          ) : (
            <div className="itmu-reports-table-wrap">
              <table className="itmu-reports-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Units Sold</th>
                    <th style={{ textAlign: 'right' }}>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {best.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.name}</strong>
                        <div className="itmu-reports-subcell">{p.category}</div>
                      </td>
                      <td><span className="itmu-reports-pill is-green">{p.units_sold} sold</span></td>
                      <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="itmu-reports-card">
          <div className="itmu-reports-card-head">
            <h3>Least-Selling Products</h3>
          </div>
          {least.length === 0 ? (
            <ReportEmptyState />
          ) : (
            <div className="itmu-reports-table-wrap">
              <table className="itmu-reports-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Units Sold</th>
                    <th style={{ textAlign: 'right' }}>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {least.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <strong>{p.name}</strong>
                        <div className="itmu-reports-subcell">{p.category}</div>
                      </td>
                      <td><span className="itmu-reports-pill is-neutral">{p.units_sold} sold</span></td>
                      <td style={{ textAlign: 'right' }}>{formatINR(p.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Product-wise Sales Quantity &amp; Revenue</h3>
        </div>
        {allRows.length === 0 ? (
          <ReportEmptyState />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Unit Price</th>
                  <th>Qty Sold</th>
                  <th>Current Stock</th>
                  <th style={{ textAlign: 'right' }}>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {allRows.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.category}</td>
                    <td>{formatINR(p.price)}</td>
                    <td>{p.units_sold}</td>
                    <td>{p.current_stock}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#064E3B' }}>{formatINR(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function InventoryReportTab({ inventory = {}, searchTerm = '', onOpenLossModal }) {
  const [stockFilter, setStockFilter] = useState('all');
  const [moveFilter, setMoveFilter] = useState('all');
  const q = searchTerm.trim().toLowerCase();

  const currentRows = inventory.current_stock || [];
  const lowRows = inventory.low_stock_products || [];
  const oosRows = inventory.out_of_stock_products || [];
  const movements = inventory.stock_movements || [];
  const damagedDead = inventory.damaged_dead_records || [];
  const restocks = inventory.restocking_history || [];

  const shownStock = (
    stockFilter === 'low' ? lowRows : stockFilter === 'out' ? oosRows : currentRows
  ).filter((p) => !q || (p.name || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q));

  const shownMovements = (
    moveFilter === 'restock'
      ? restocks
      : moveFilter === 'loss'
      ? damagedDead
      : movements
  ).filter(
    (m) =>
      !q ||
      (m.product_name || '').toLowerCase().includes(q) ||
      (m.movement_label || '').toLowerCase().includes(q) ||
      (m.reference || '').toLowerCase().includes(q) ||
      (m.notes || '').toLowerCase().includes(q)
  );

  return (
    <div className="itmu-reports-stack">
      <div className="itmu-reports-mini-kpis">
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Catalog SKUs</span>
          <strong className="itmu-reports-v">{currentRows.length}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Low-Stock Products</span>
          <strong className="itmu-reports-v is-amber">{lowRows.length}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Out-of-Stock Products</span>
          <strong className="itmu-reports-v is-red">{oosRows.length}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Damaged / Dead Records</span>
          <strong className="itmu-reports-v is-red">{damagedDead.length}</strong>
        </div>
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Current Stock, Low-Stock &amp; Out-of-Stock</h3>
          <div className="itmu-reports-seg">
            <button type="button" className={stockFilter === 'all' ? 'is-active' : ''} onClick={() => setStockFilter('all')}>
              All ({currentRows.length})
            </button>
            <button type="button" className={stockFilter === 'low' ? 'is-active' : ''} onClick={() => setStockFilter('low')}>
              Low Stock ({lowRows.length})
            </button>
            <button type="button" className={stockFilter === 'out' ? 'is-active' : ''} onClick={() => setStockFilter('out')}>
              Out of Stock ({oosRows.length})
            </button>
          </div>
        </div>
        {shownStock.length === 0 ? (
          <ReportEmptyState />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Current Stock</th>
                  <th>Reorder Level</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {shownStock.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.name}</strong></td>
                    <td>{s.category}</td>
                    <td><strong>{s.quantity}</strong></td>
                    <td>{s.reorder_level}</td>
                    <td>
                      <span
                        className={`itmu-reports-pill ${
                          s.stock_status === 'Out of Stock'
                            ? 'is-red'
                            : s.stock_status === 'Low Stock'
                            ? 'is-amber'
                            : 'is-green'
                        }`}
                      >
                        {s.stock_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <div>
            <h3>Stock Movement, Restocking &amp; Plant Loss History</h3>
            <p>Tracks restocks, sales deductions, cancellation restores, and damaged/dead plant write-offs.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <div className="itmu-reports-seg">
              <button type="button" className={moveFilter === 'all' ? 'is-active' : ''} onClick={() => setMoveFilter('all')}>
                All ({movements.length})
              </button>
              <button type="button" className={moveFilter === 'restock' ? 'is-active' : ''} onClick={() => setMoveFilter('restock')}>
                Restocking ({restocks.length})
              </button>
              <button type="button" className={moveFilter === 'loss' ? 'is-active' : ''} onClick={() => setMoveFilter('loss')}>
                Damaged / Dead ({damagedDead.length})
              </button>
            </div>
            <button type="button" className="itmu-btn-outline" onClick={onOpenLossModal}>
              <PlusCircle size={15} />
              <span>Record Damaged / Dead Plant</span>
            </button>
          </div>
        </div>
        {shownMovements.length === 0 ? (
          <ReportEmptyState message="No stock movement records found for this date range." />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Product</th>
                  <th>Movement Type</th>
                  <th>Change</th>
                  <th>New Stock</th>
                  <th>Reference</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {shownMovements.map((m) => (
                  <tr key={m.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{m.created_at}</td>
                    <td><strong>{m.product_name}</strong></td>
                    <td>
                      <span
                        className={`itmu-reports-pill ${
                          m.movement_type === 'damaged' || m.movement_type === 'dead'
                            ? 'is-red'
                            : m.movement_type === 'restock' || m.movement_type === 'cancel_restore'
                            ? 'is-green'
                            : 'is-neutral'
                        }`}
                      >
                        {m.movement_label}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: m.quantity_change >= 0 ? '#15803D' : '#DC2626' }}>
                      {m.quantity_change > 0 ? `+${m.quantity_change}` : m.quantity_change}
                    </td>
                    <td>{m.new_quantity}</td>
                    <td><code>{m.reference || '—'}</code></td>
                    <td>{m.notes || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function CustomerReportTab({ customers = {}, searchTerm = '' }) {
  const q = searchTerm.trim().toLowerCase();
  const filterCust = (list) =>
    !q
      ? list
      : list.filter(
          (c) =>
            (c.name || '').toLowerCase().includes(q) ||
            (c.email || '').toLowerCase().includes(q) ||
            (c.phone || '').toLowerCase().includes(q) ||
            String(c.id).includes(q)
        );

  const activeList = filterCust(customers.most_active || []);
  const allStats = filterCust(customers.customer_stats || []);

  return (
    <div className="itmu-reports-stack">
      <div className="itmu-reports-mini-kpis">
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Total Registered Customers</span>
          <strong className="itmu-reports-v is-green">{customers.total_registered ?? 0}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">New Customers (In Range)</span>
          <strong className="itmu-reports-v">{customers.new_customers ?? 0}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Returning Customers (2+ Orders)</span>
          <strong className="itmu-reports-v is-green">{customers.returning_customers ?? 0}</strong>
        </div>
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Most Active Customers (In Date Range)</h3>
        </div>
        {activeList.length === 0 ? (
          <ReportEmptyState message="No customer order activity in this date range." />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Orders</th>
                  <th>Completed</th>
                  <th>Last Order</th>
                  <th style={{ textAlign: 'right' }}>Paid Spend</th>
                </tr>
              </thead>
              <tbody>
                {activeList.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>#{c.id} · {c.name}</strong>
                      <div className="itmu-reports-subcell">{c.email}</div>
                    </td>
                    <td>{c.orders_count}</td>
                    <td>{c.completed_count}</td>
                    <td>{c.last_order_date}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700, color: '#064E3B' }}>{formatINR(c.total_spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Customer-wise Purchase &amp; Order Statistics</h3>
        </div>
        {allStats.length === 0 ? (
          <ReportEmptyState />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>ID &amp; Name</th>
                  <th>Email / Phone</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Orders (Range)</th>
                  <th>Lifetime Orders</th>
                  <th>Cancelled</th>
                  <th style={{ textAlign: 'right' }}>Paid Total</th>
                </tr>
              </thead>
              <tbody>
                {allStats.map((c) => (
                  <tr key={c.id}>
                    <td><strong>#{c.id} · {c.name}</strong></td>
                    <td>
                      <div>{c.email}</div>
                      <div className="itmu-reports-subcell">{c.phone}</div>
                    </td>
                    <td>
                      <span className={`itmu-reports-pill ${c.status === 'Blocked' ? 'is-red' : 'is-green'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>{c.date_joined}</td>
                    <td>{c.orders_count}</td>
                    <td>{c.lifetime_orders}</td>
                    <td>{c.cancelled_count}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(c.total_spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function PaymentReportTab({ payments = {}, searchTerm = '' }) {
  const q = searchTerm.trim().toLowerCase();
  const methods = payments.method_breakdown || [];
  const txList = (payments.transactions || []).filter(
    (t) =>
      !q ||
      (t.transaction_id || '').toLowerCase().includes(q) ||
      (t.order_number || '').toLowerCase().includes(q) ||
      (t.customer_name || '').toLowerCase().includes(q) ||
      (t.payment_method || '').toLowerCase().includes(q) ||
      (t.status || '').toLowerCase().includes(q)
  );

  return (
    <div className="itmu-reports-stack">
      <div className="itmu-reports-mini-kpis">
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Paid Amount</span>
          <strong className="itmu-reports-v is-green">{formatINR(payments.paid_amount)}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Pending Amount</span>
          <strong className="itmu-reports-v is-amber">{formatINR(payments.pending_amount)}</strong>
        </div>
        <div className="itmu-reports-mini-card">
          <span className="itmu-reports-k">Refunded Amount</span>
          <strong className="itmu-reports-v is-red">{formatINR(payments.refunded_amount)}</strong>
        </div>
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Payment Method Breakdown</h3>
        </div>
        {methods.length === 0 ? (
          <ReportEmptyState message="No payment transactions found in this date range." />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Payment Method</th>
                  <th>Transactions</th>
                  <th style={{ textAlign: 'right' }}>Paid Amount</th>
                  <th style={{ textAlign: 'right' }}>Pending Amount</th>
                  <th style={{ textAlign: 'right' }}>Total Volume</th>
                </tr>
              </thead>
              <tbody>
                {methods.map((m, idx) => (
                  <tr key={idx}>
                    <td><strong>{m.payment_method}</strong></td>
                    <td>{m.count}</td>
                    <td style={{ textAlign: 'right', color: '#15803D', fontWeight: 700 }}>{formatINR(m.paid_amount)}</td>
                    <td style={{ textAlign: 'right', color: '#D97706', fontWeight: 700 }}>{formatINR(m.pending_amount)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(m.total_amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="itmu-reports-card">
        <div className="itmu-reports-card-head">
          <h3>Payment Transaction History</h3>
        </div>
        {txList.length === 0 ? (
          <ReportEmptyState />
        ) : (
          <div className="itmu-reports-table-wrap">
            <table className="itmu-reports-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date &amp; Time</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {txList.map((t) => (
                  <tr key={t.id}>
                    <td><code>{t.transaction_id}</code></td>
                    <td><code>{t.order_number}</code></td>
                    <td>{t.customer_name}</td>
                    <td>{t.payment_method}</td>
                    <td>
                      <span
                        className={`itmu-reports-pill ${
                          t.status === 'Paid'
                            ? 'is-green'
                            : t.status === 'Pending'
                            ? 'is-amber'
                            : 'is-red'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>{t.created_at}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{formatINR(t.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
