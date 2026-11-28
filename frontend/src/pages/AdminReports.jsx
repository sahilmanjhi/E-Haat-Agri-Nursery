import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  Calendar,
  Download,
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  Layers,
  CheckCircle2,
  AlertCircle,
  FileText,
  Printer,
  ChevronRight,
  ArrowUpRight,
  Sparkles,
  Info
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';

export default function AdminReports({ onNavigate, onLogout }) {
  const [selectedRange, setSelectedRange] = useState('30d');
  const [selectedTab, setSelectedTab] = useState('sales');

  useEffect(() => {
    document.title = 'Analytics & Reports | ITMU E-Haat Admin';
  }, []);

  const kpis = [
    {
      label: 'Gross Sales Revenue',
      value: '₹1,48,250',
      change: '+18.4%',
      trend: 'up',
      subtext: 'vs. previous 30 days',
      icon: TrendingUp,
      color: '#146B3A',
      bg: '#EAF5EF'
    },
    {
      label: 'Total Orders Completed',
      value: '186 Orders',
      change: '+12.1%',
      trend: 'up',
      subtext: '94.2% fulfillment rate',
      icon: ShoppingBag,
      color: '#2563EB',
      bg: '#EFF6FF'
    },
    {
      label: 'Average Order Value (AOV)',
      value: '₹797',
      change: '+5.6%',
      trend: 'up',
      subtext: 'Across all customer segments',
      icon: DollarSign,
      color: '#D97706',
      bg: '#FEF3C7'
    },
    {
      label: 'Repeat Customer Rate',
      value: '42.8%',
      change: '+4.2%',
      trend: 'up',
      subtext: 'High campus nursery loyalty',
      icon: Users,
      color: '#7C3AED',
      bg: '#F5F3FF'
    }
  ];

  const categoryBreakdown = [
    { name: 'Indoor Air-Purifying Plants', revenue: '₹54,200', units: 142, share: 36.5, color: '#146B3A' },
    { name: 'Vegetables & Campus Crops', revenue: '₹38,100', units: 190, share: 25.7, color: '#16A34A' },
    { name: 'Fruit Seedlings & Saplings', revenue: '₹29,450', units: 76, share: 19.8, color: '#2563EB' },
    { name: 'Plant Care, Organic Soils & Feed', revenue: '₹16,500', units: 110, share: 11.1, color: '#D97706' },
    { name: 'Ceramic Planters & Eco-Pots', revenue: '₹10,000', units: 58, share: 6.9, color: '#7C3AED' }
  ];

  const topSellingProducts = [
    { name: 'Snake Plant (Sansevieria)', category: 'Indoor Plants', units: 48, revenue: '₹14,400', stock: 32, status: 'High Demand' },
    { name: 'Peace Lily (Spathiphyllum)', category: 'Indoor Plants', units: 36, revenue: '₹14,040', stock: 18, status: 'Fast Moving' },
    { name: 'Cabbage (Organic Crop)', category: 'Vegetables Crops', units: 62, revenue: '₹1,240', stock: 24, status: 'In Season' },
    { name: 'Banana Tree Seedling', category: 'Fruit Crops', units: 18, revenue: '₹1,800', stock: 15, status: 'Steady' },
    { name: 'ZZ Plant (Zamioculcas)', category: 'Low Light Plants', units: 28, revenue: '₹13,720', stock: 14, status: 'High Demand' },
    { name: 'Aloe Vera Barbadensis', category: 'Medicinal & Succulents', units: 42, revenue: '₹6,300', stock: 20, status: 'Popular' }
  ];

  const recentHarvestAudits = [
    { date: '27 Nov 2026', batch: 'BATCH-CAB-04', product: 'Fresh Cabbage Seedlings', nurseryHead: 'Farm Unit 2', quantity: '100 Units', healthScore: '98% Grade A' },
    { date: '24 Nov 2026', batch: 'BATCH-BAN-01', product: 'Tissue Cultured Banana Saplings', nurseryHead: 'Orchard House', quantity: '45 Units', healthScore: '96% Grade A' },
    { date: '20 Nov 2026', batch: 'BATCH-SNK-08', product: 'Variegated Snake Plants', nurseryHead: 'Greenhouse Alpha', quantity: '60 Units', healthScore: '99% Grade A' },
    { date: '15 Nov 2026', batch: 'BATCH-PCY-03', product: 'White Peace Lilies', nurseryHead: 'Shade House Beta', quantity: '50 Units', healthScore: '95% Grade A' }
  ];

  return (
    <AdminLayout
      activeNav="reports"
      onNavigate={onNavigate}
      onLogout={onLogout}
      headerActions={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select
            value={selectedRange}
            onChange={(e) => setSelectedRange(e.target.value)}
            style={{
              padding: '8px 14px',
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#133827',
              background: '#FFFFFF',
              border: '1.5px solid #D2E0D8',
              borderRadius: 8,
              cursor: 'pointer'
            }}
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">This Quarter (90 Days)</option>
            <option value="1y">Year to Date (2026)</option>
          </select>

          <button
            type="button"
            className="itmu-admin-btn-secondary"
            onClick={() => window.print()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              fontSize: '0.85rem',
              fontWeight: 600,
              background: '#FFFFFF',
              border: '1.5px solid #D2E0D8',
              borderRadius: 8,
              cursor: 'pointer',
              color: '#133827'
            }}
          >
            <Printer size={15} />
            <span>Print Report</span>
          </button>
        </div>
      }
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', paddingBottom: 60 }}>
        {/* Page Title & Breadcrumb */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: '#68897A', marginBottom: 4 }}>
            <span>Admin Portal</span>
            <ChevronRight size={13} />
            <span style={{ color: '#146B3A', fontWeight: 600 }}>Analytics &amp; Business Reports</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#133827', margin: 0, letterSpacing: '-0.02em' }}>
                Analytics &amp; Performance Reports
              </h1>
              <p style={{ margin: '4px 0 0', fontSize: '0.88rem', color: '#68897A' }}>
                Comprehensive revenue, botanical category distribution, inventory turnover, and campus sales telemetry.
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
              <span>Static Reporting Overview Active</span>
            </div>
          </div>
        </div>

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
            <strong>Static Preview Mode:</strong> This page presents the planned layout and telemetry metrics for the ITMU E-Haat reporting dashboard. Custom SQL export engines and automated periodic email schedules will be connected in an upcoming release.
          </span>
        </div>

        {/* 1. KPI Cards Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 16,
          marginBottom: 28
        }}>
          {kpis.map((kpi, idx) => {
            const IconComponent = kpi.icon;
            return (
              <div
                key={idx}
                style={{
                  background: '#FFFFFF',
                  borderRadius: 12,
                  padding: '20px 22px',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                  border: '1px solid #E6ECE8',
                  position: 'relative',
                  overflow: 'hidden'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#68897A' }}>
                    {kpi.label}
                  </div>
                  <div style={{
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    background: kpi.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: kpi.color
                  }}>
                    <IconComponent size={18} />
                  </div>
                </div>

                <div style={{ fontSize: '1.65rem', fontWeight: 800, color: '#133827', marginTop: 10, letterSpacing: '-0.02em' }}>
                  {kpi.value}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: '0.78rem' }}>
                  <span style={{
                    color: '#15803D',
                    fontWeight: 700,
                    background: '#DCFCE7',
                    padding: '2px 6px',
                    borderRadius: 4,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 2
                  }}>
                    <ArrowUpRight size={12} />
                    {kpi.change}
                  </span>
                  <span style={{ color: '#889890' }}>{kpi.subtext}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* 2. Category Performance & Sales Share */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
          gap: 20,
          marginBottom: 28
        }}>
          {/* Sales Breakdown by Category */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: 12,
            padding: 24,
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            border: '1px solid #E6ECE8'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                  Revenue by Botanical Category
                </h3>
                <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: '#68897A' }}>
                  Sales contribution across nursery categories (30-day window)
                </p>
              </div>
              <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#146B3A', background: '#EAF5EF', padding: '4px 10px', borderRadius: 20 }}>
                100% Tracked
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {categoryBreakdown.map((cat, idx) => (
                <div key={idx}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, color: '#133827' }}>{cat.name}</span>
                    <span style={{ fontWeight: 700, color: '#146B3A' }}>
                      {cat.revenue} <small style={{ color: '#889890', fontWeight: 400 }}>({cat.units} sold)</small>
                    </span>
                  </div>
                  {/* Progress bar */}
                  <div style={{ width: '100%', height: 8, background: '#F0F4F2', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{
                      width: `${cat.share}%`,
                      height: '100%',
                      background: cat.color,
                      borderRadius: 4,
                      transition: 'width 0.4s ease'
                    }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 3 }}>
                    <span style={{ fontSize: '0.72rem', color: '#68897A', fontWeight: 600 }}>{cat.share}% share</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Operational Performance & Quality Summary */}
          <div style={{
            background: '#FFFFFF',
            borderRadius: 12,
            padding: 24,
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            border: '1px solid #E6ECE8',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between'
          }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                Fulfillment &amp; Health Metrics
              </h3>
              <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: '#68897A' }}>
                Quality assurance ratings and delivery turnaround benchmarks
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 20 }}>
                <div style={{ padding: '16px', background: '#F8FAF9', borderRadius: 8, border: '1px solid #EBF1ED' }}>
                  <div style={{ fontSize: '0.76rem', color: '#68897A', textTransform: 'uppercase', fontWeight: 600 }}>Avg. Dispatch Time</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#133827', marginTop: 4 }}>18.4 Hrs</div>
                  <div style={{ fontSize: '0.74rem', color: '#15803D', marginTop: 4, fontWeight: 600 }}>Same-day on campus</div>
                </div>

                <div style={{ padding: '16px', background: '#F8FAF9', borderRadius: 8, border: '1px solid #EBF1ED' }}>
                  <div style={{ fontSize: '0.76rem', color: '#68897A', textTransform: 'uppercase', fontWeight: 600 }}>Plant Survival Rate</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#133827', marginTop: 4 }}>99.2%</div>
                  <div style={{ fontSize: '0.74rem', color: '#15803D', marginTop: 4, fontWeight: 600 }}>Transit-safe packaging</div>
                </div>

                <div style={{ padding: '16px', background: '#F8FAF9', borderRadius: 8, border: '1px solid #EBF1ED' }}>
                  <div style={{ fontSize: '0.76rem', color: '#68897A', textTransform: 'uppercase', fontWeight: 600 }}>Cancellation Rate</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#133827', marginTop: 4 }}>1.6%</div>
                  <div style={{ fontSize: '0.74rem', color: '#2563EB', marginTop: 4, fontWeight: 600 }}>Industry avg: 5.4%</div>
                </div>

                <div style={{ padding: '16px', background: '#F8FAF9', borderRadius: 8, border: '1px solid #EBF1ED' }}>
                  <div style={{ fontSize: '0.76rem', color: '#68897A', textTransform: 'uppercase', fontWeight: 600 }}>Customer Rating</div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#133827', marginTop: 4 }}>4.92 / 5</div>
                  <div style={{ fontSize: '0.74rem', color: '#D97706', marginTop: 4, fontWeight: 600 }}>142 Verified reviews</div>
                </div>
              </div>
            </div>

            <div style={{
              marginTop: 20,
              padding: '12px 14px',
              borderRadius: 8,
              background: '#F0F7F3',
              border: '1px dashed #B8D6C5',
              fontSize: '0.78rem',
              color: '#1B5438'
            }}>
              <strong>Campus Nursery Note:</strong> Winter seedling propagation is on schedule. Automated weather sensors in Greenhouse Alpha are active.
            </div>
          </div>
        </div>

        {/* 3. Top Performing Botanical Products Table */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 12,
          padding: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          border: '1px solid #E6ECE8',
          marginBottom: 28
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
                Top Performing Botanical Inventory
              </h3>
              <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: '#68897A' }}>
                Highest velocity plants and revenue generating crops
              </p>
            </div>
          </div>

          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid #E5EBE7', color: '#5C7A6D', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '12px 14px' }}>Plant Product</th>
                  <th style={{ padding: '12px 14px' }}>Category</th>
                  <th style={{ padding: '12px 14px', textAlign: 'center' }}>Units Sold</th>
                  <th style={{ padding: '12px 14px', textAlign: 'right' }}>Total Revenue</th>
                  <th style={{ padding: '12px 14px', textAlign: 'center' }}>Current Stock</th>
                  <th style={{ padding: '12px 14px', textAlign: 'center' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {topSellingProducts.map((p, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F0F4F2' }}>
                    <td style={{ padding: '14px', fontWeight: 700, color: '#133827' }}>
                      {p.name}
                    </td>
                    <td style={{ padding: '14px', color: '#4D6B5D' }}>
                      {p.category}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'center', fontWeight: 600, color: '#133827' }}>
                      {p.units}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'right', fontWeight: 700, color: '#146B3A' }}>
                      {p.revenue}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'center', color: '#4D6B5D' }}>
                      {p.stock} units
                    </td>
                    <td style={{ padding: '14px', textAlign: 'center' }}>
                      <span style={{
                        padding: '3px 8px',
                        borderRadius: 12,
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        background: '#EAF5EF',
                        color: '#146B3A'
                      }}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4. Recent Farm Harvest & Inspection Log */}
        <div style={{
          background: '#FFFFFF',
          borderRadius: 12,
          padding: 24,
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          border: '1px solid #E6ECE8'
        }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#133827' }}>
            Nursery Harvest &amp; Quality Audit Log
          </h3>
          <p style={{ margin: '3px 0 16px', fontSize: '0.8rem', color: '#68897A' }}>
            Recorded botanical audits, germination inspection, and nursery stock readiness
          </p>

          <div style={{ overflowX: 'auto', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
              <thead>
                <tr style={{ borderBottom: '1.5px solid #E5EBE7', color: '#5C7A6D', fontSize: '0.76rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  <th style={{ padding: '10px 12px' }}>Audit Date</th>
                  <th style={{ padding: '10px 12px' }}>Batch Code</th>
                  <th style={{ padding: '10px 12px' }}>Botanical Plant / Crop</th>
                  <th style={{ padding: '10px 12px' }}>Location / Unit</th>
                  <th style={{ padding: '10px 12px', textAlign: 'center' }}>Quantity</th>
                  <th style={{ padding: '10px 12px', textAlign: 'right' }}>Health Score</th>
                </tr>
              </thead>
              <tbody>
                {recentHarvestAudits.map((a, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #F0F4F2' }}>
                    <td style={{ padding: '12px', color: '#68897A' }}>{a.date}</td>
                    <td style={{ padding: '12px', fontFamily: 'monospace', fontWeight: 600, color: '#146B3A' }}>{a.batch}</td>
                    <td style={{ padding: '12px', fontWeight: 600, color: '#133827' }}>{a.product}</td>
                    <td style={{ padding: '12px', color: '#4D6B5D' }}>{a.nurseryHead}</td>
                    <td style={{ padding: '12px', textAlign: 'center', color: '#133827' }}>{a.quantity}</td>
                    <td style={{ padding: '12px', textAlign: 'right', fontWeight: 600, color: '#15803D' }}>{a.healthScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
