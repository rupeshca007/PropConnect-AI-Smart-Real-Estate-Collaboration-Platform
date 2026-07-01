import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';
import { TrendingUp, Users, Building2, DollarSign, Clock, Target, ArrowUpRight } from 'lucide-react';
import Layout from '../components/Layout';
import { BROKER_ANALYTICS } from '../utils/mockData';

Chart.register(...registerables);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function useChart(ref, config) {
  useEffect(() => {
    if (!ref.current) return;
    const chart = new Chart(ref.current, config);
    return () => chart.destroy();
  }, []);
}

function LeadsChart() {
  const ref = useRef(null);
  useChart(ref, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [{
        label: 'Monthly Leads',
        data: BROKER_ANALYTICS.monthlyLeads,
        backgroundColor: 'rgba(59,130,246,0.6)',
        borderColor: '#3b82f6',
        borderWidth: 2,
        borderRadius: 6,
        borderSkipped: false,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a2035', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, cornerRadius: 8 } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
      },
    },
  });
  return <canvas ref={ref} />;
}

function RevenueChart() {
  const ref = useRef(null);
  useChart(ref, {
    type: 'line',
    data: {
      labels: MONTHS,
      datasets: [{
        label: 'Revenue (₹)',
        data: BROKER_ANALYTICS.monthlyRevenue,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16,185,129,0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#0d1120',
        pointBorderWidth: 2,
        pointRadius: 5,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { backgroundColor: '#1a2035', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, cornerRadius: 8, callbacks: { label: ctx => `₹${(ctx.raw/1000).toFixed(0)}K` } } },
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 11 } } },
        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#94a3b8', font: { size: 11 }, callback: v => `₹${(v/1000).toFixed(0)}K` } },
      },
    },
  });
  return <canvas ref={ref} />;
}

function SourceChart() {
  const ref = useRef(null);
  useChart(ref, {
    type: 'doughnut',
    data: {
      labels: Object.keys(BROKER_ANALYTICS.leadSources),
      datasets: [{
        data: Object.values(BROKER_ANALYTICS.leadSources),
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'],
        borderColor: '#0d1120',
        borderWidth: 3,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '70%',
      plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, font: { size: 12 } } }, tooltip: { backgroundColor: '#1a2035', titleColor: '#f1f5f9', bodyColor: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, cornerRadius: 8 } },
    },
  });
  return <canvas ref={ref} />;
}

function PropertyTypeChart() {
  const ref = useRef(null);
  useChart(ref, {
    type: 'doughnut',
    data: {
      labels: Object.keys(BROKER_ANALYTICS.propertyTypes),
      datasets: [{
        data: Object.values(BROKER_ANALYTICS.propertyTypes),
        backgroundColor: ['#06b6d4', '#8b5cf6', '#f59e0b', '#ec4899'],
        borderColor: '#0d1120',
        borderWidth: 3,
        hoverOffset: 8,
      }],
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: '70%',
      plugins: { legend: { position: 'bottom', labels: { color: '#94a3b8', padding: 16, font: { size: 12 } } }, tooltip: { backgroundColor: '#1a2035', bodyColor: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1, cornerRadius: 8 } },
    },
  });
  return <canvas ref={ref} />;
}

const DEAL_STATUS = { Closed: 'badge-accent', 'In Progress': 'badge-primary', Negotiating: 'badge-warning' };

export default function BrokerDashboard() {
  const a = BROKER_ANALYTICS;

  const stats = [
    { icon: Users, label: 'Total Leads', value: a.totalLeads, change: '+18%', color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
    { icon: Building2, label: 'Active Clients', value: a.activeClients, change: '+5%', color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
    { icon: Target, label: 'Closed Deals', value: a.closedDeals, change: '+21%', color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
    { icon: DollarSign, label: 'Revenue', value: `₹${(a.totalRevenue/100000).toFixed(0)}L`, change: '+32%', color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
    { icon: TrendingUp, label: 'Conversion Rate', value: `${a.conversionRate}%`, change: '+3.2%', color: '#06b6d4', bg: 'rgba(6,182,212,0.15)' },
    { icon: Clock, label: 'Avg Response', value: a.avgResponseTime, change: '-4 min', color: '#ec4899', bg: 'rgba(236,72,153,0.15)' },
  ];

  return (
    <Layout title="Broker Analytics">
      {/* Stats grid */}
      <div className="stats-grid" style={{ marginBottom: 'var(--space-8)' }}>
        {stats.map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="stat-icon" style={{ background: s.bg }}>
                <s.icon size={22} color={s.color} />
              </div>
              <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.8rem', fontWeight: 700, color: s.change.startsWith('-') && s.label !== 'Avg Response' ? 'var(--clr-danger)' : 'var(--clr-accent)' }}>
                <ArrowUpRight size={14} /> {s.change}
              </span>
            </div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
        <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
          <h4 style={{ color: 'var(--clr-text)', marginBottom: 20 }}>Monthly Leads</h4>
          <div style={{ height: 260 }}>
            <LeadsChart />
          </div>
        </div>
        <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
          <h4 style={{ color: 'var(--clr-text)', marginBottom: 20 }}>Lead Sources</h4>
          <div style={{ height: 260 }}>
            <SourceChart />
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 'var(--space-6)', marginBottom: 'var(--space-6)' }}>
        <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
          <h4 style={{ color: 'var(--clr-text)', marginBottom: 20 }}>Revenue Trend</h4>
          <div style={{ height: 260 }}>
            <RevenueChart />
          </div>
        </div>
        <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
          <h4 style={{ color: 'var(--clr-text)', marginBottom: 20 }}>Property Types</h4>
          <div style={{ height: 260 }}>
            <PropertyTypeChart />
          </div>
        </div>
      </div>

      {/* Recent deals table */}
      <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
        <h4 style={{ color: 'var(--clr-text)', marginBottom: 20 }}>Recent Deals</h4>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr>
                {['Property', 'Buyer', 'Deal Value', 'Date', 'Status'].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.78rem', fontWeight: 600, color: 'var(--clr-text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--clr-border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {a.recentDeals.map((deal, i) => (
                <tr key={i}>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontWeight: 600, color: 'var(--clr-text)', fontSize: '0.875rem' }}>{deal.property}</td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.875rem', color: 'var(--clr-text-muted)' }}>{deal.buyer}</td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontWeight: 700, color: 'var(--clr-accent)', fontSize: '0.875rem' }}>
                    {deal.value >= 10000000 ? `₹${(deal.value/10000000).toFixed(1)} Cr` : `₹${(deal.value/100000).toFixed(0)}L`}
                  </td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.82rem', color: 'var(--clr-text-muted)' }}>
                    {new Date(deal.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  </td>
                  <td style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className={`badge ${DEAL_STATUS[deal.status]}`}>{deal.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
