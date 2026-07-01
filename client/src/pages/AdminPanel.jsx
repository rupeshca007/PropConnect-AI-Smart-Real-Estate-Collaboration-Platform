import { useState } from 'react';
import { Shield, Users, Building2, MessageSquare, BarChart3, Settings, Search, CheckCircle2, X, Eye, Trash2, UserCheck } from 'lucide-react';
import Layout from '../components/Layout';
import { PROPERTIES, USERS } from '../utils/mockData';
import toast from 'react-hot-toast';

const ADMIN_STATS = [
  { label: 'Total Users', value: '8,247', icon: Users, color: '#3b82f6', bg: 'rgba(59,130,246,0.15)', change: '+128 this month' },
  { label: 'Active Listings', value: '1,284', icon: Building2, color: '#10b981', bg: 'rgba(16,185,129,0.15)', change: '+46 this week' },
  { label: 'Verified Properties', value: '892', icon: CheckCircle2, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', change: '69.5% of total' },
  { label: 'Monthly Revenue', value: '₹58.6L', icon: BarChart3, color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)', change: '+32% YoY' },
];

const DEMO_USERS_ADMIN = [
  { id: 'u1', name: 'Aarav Patel', email: 'aarav@example.com', role: 'buyer', status: 'active', joined: '2026-05-12', properties: 0, reports: 0 },
  { id: 'u2', name: 'Sneha Joshi', email: 'sneha@example.com', role: 'buyer', status: 'active', joined: '2026-06-03', properties: 0, reports: 0 },
  { id: 'b1', name: 'Rajesh Kumar', email: 'rajesh@propconnect.ai', role: 'broker', status: 'active', joined: '2026-01-15', properties: 34, reports: 0 },
  { id: 'b2', name: 'Priya Sharma', email: 'priya@propconnect.ai', role: 'broker', status: 'active', joined: '2026-02-20', properties: 28, reports: 0 },
  { id: 'b3', name: 'Arjun Mehta', email: 'arjun@propconnect.ai', role: 'broker', status: 'suspended', joined: '2026-03-10', properties: 12, reports: 2 },
];

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview');
  const [userSearch, setUserSearch] = useState('');
  const [propSearch, setPropSearch] = useState('');
  const [users, setUsers] = useState(DEMO_USERS_ADMIN);
  const [properties, setProperties] = useState(PROPERTIES);

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()));
  const filteredProps = properties.filter(p => p.title.toLowerCase().includes(propSearch.toLowerCase()) || p.locality.toLowerCase().includes(propSearch.toLowerCase()));

  const toggleUserStatus = (id) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u));
    toast.success('User status updated');
  };

  const removeProperty = (id) => {
    if (window.confirm('Remove this listing?')) {
      setProperties(prev => prev.filter(p => p.id !== id));
      toast.success('Property removed');
    }
  };

  const ROLE_BADGE = { admin: 'badge-danger', broker: 'badge-accent', buyer: 'badge-primary', owner: 'badge-purple' };

  return (
    <Layout title="Admin Panel">
      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 'var(--space-8)' }}>
        {ADMIN_STATS.map(s => (
          <div key={s.label} className="stat-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="stat-icon" style={{ background: s.bg }}>
                <s.icon size={22} color={s.color} />
              </div>
              <Shield size={16} color="var(--clr-text-subtle)" />
            </div>
            <div className="stat-value">{s.value}</div>
            <div className="stat-label">{s.label}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)' }}>{s.change}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 'var(--space-6)', width: 'fit-content' }}>
        {[['overview', 'Overview'], ['users', `Users (${users.length})`], ['properties', `Properties (${properties.length})`]].map(([val, label]) => (
          <button key={val} className={`tab${activeTab === val ? ' active' : ''}`} onClick={() => setActiveTab(val)}>{label}</button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === 'overview' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
          {/* System Status */}
          <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
            <h4 style={{ marginBottom: 20 }}>System Status</h4>
            {[
              { service: 'API Server', status: 'operational', latency: '12ms' },
              { service: 'MongoDB', status: 'operational', latency: '4ms' },
              { service: 'Redis Cache', status: 'operational', latency: '1ms' },
              { service: 'Socket.IO', status: 'operational', latency: '8ms' },
              { service: 'AI Assistant', status: 'operational', latency: '450ms' },
              { service: 'Email Service', status: 'degraded', latency: '2.1s' },
            ].map(s => (
              <div key={s.service} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: s.status === 'operational' ? 'var(--clr-accent)' : 'var(--clr-warning)', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--clr-text)' }}>{s.service}</span>
                </div>
                <div style={{ display: 'flex', align: 'center', gap: 10 }}>
                  <span style={{ fontSize: '0.78rem', color: 'var(--clr-text-subtle)' }}>{s.latency}</span>
                  <span className={`badge ${s.status === 'operational' ? 'badge-accent' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>{s.status}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
            <h4 style={{ marginBottom: 20 }}>Recent Activity</h4>
            {[
              { type: '🆕', text: 'New property listed in Whitefield', time: '2 min ago' },
              { type: '👤', text: 'Aarav Patel registered as buyer', time: '15 min ago' },
              { type: '💬', text: '23 new chat messages sent', time: '32 min ago' },
              { type: '✅', text: 'HSR Layout Studio verified', time: '1 hr ago' },
              { type: '📅', text: 'Visit booking confirmed — Brigade Cosmo', time: '2 hr ago' },
              { type: '🔴', text: 'User report submitted for review', time: '3 hr ago' },
              { type: '📈', text: 'Monthly analytics report generated', time: '5 hr ago' },
            ].map((a, i) => (
              <div key={i} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ fontSize: '1rem', flexShrink: 0 }}>{a.type}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.83rem', color: 'var(--clr-text)' }}>{a.text}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-subtle)', marginTop: 2 }}>{a.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users */}
      {activeTab === 'users' && (
        <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
          <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
              <input className="input" style={{ paddingLeft: 36, fontSize: '0.85rem' }} placeholder="Search users..." value={userSearch} onChange={e => setUserSearch(e.target.value)} />
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr>
                {['User', 'Role', 'Status', 'Joined', 'Properties', 'Reports', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '0.78rem', fontWeight: 600, color: 'var(--clr-text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--clr-border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="avatar avatar-sm">{u.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--clr-text)' }}>{u.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)' }}>{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className={`badge ${ROLE_BADGE[u.role]}`} style={{ fontSize: '0.7rem' }}>{u.role}</span>
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className={`badge ${u.status === 'active' ? 'badge-accent' : 'badge-danger'}`} style={{ fontSize: '0.7rem' }}>{u.status}</span>
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.82rem', color: 'var(--clr-text-muted)' }}>
                    {new Date(u.joined).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.875rem', color: 'var(--clr-text)', textAlign: 'center' }}>{u.properties}</td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)', textAlign: 'center' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 700, color: u.reports > 0 ? 'var(--clr-danger)' : 'var(--clr-text-subtle)' }}>{u.reports}</span>
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-icon" style={{ width: 30, height: 30 }}><Eye size={14} /></button>
                      <button className="btn btn-ghost btn-icon" style={{ width: 30, height: 30, color: u.status === 'active' ? 'var(--clr-warning)' : 'var(--clr-accent)' }} onClick={() => toggleUserStatus(u.id)}>
                        <UserCheck size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Properties */}
      {activeTab === 'properties' && (
        <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
          <div style={{ display: 'flex', gap: 16, marginBottom: 20, alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
              <input className="input" style={{ paddingLeft: 36, fontSize: '0.85rem' }} placeholder="Search properties..." value={propSearch} onChange={e => setPropSearch(e.target.value)} />
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr>
                {['Property', 'Type', 'Price', 'Broker', 'Verified', 'Rating', 'Actions'].map(h => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: '0.78rem', fontWeight: 600, color: 'var(--clr-text-subtle)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--clr-border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredProps.map(p => (
                <tr key={p.id}>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <img src={p.images[0]} alt="" style={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 6 }} onError={e => e.target.style.display='none'} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--clr-text)', maxWidth: 180 }}>{p.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)' }}>{p.locality}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className={`badge ${p.listingType === 'rent' ? 'badge-accent' : 'badge-primary'}`} style={{ fontSize: '0.7rem', textTransform: 'capitalize' }}>{p.listingType}</span>
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontWeight: 700, color: 'var(--clr-text)', fontSize: '0.875rem' }}>{p.priceLabel}</td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.82rem', color: 'var(--clr-text-muted)' }}>{p.broker.name}</td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    {p.verified ? <CheckCircle2 size={18} color="var(--clr-accent)" /> : <X size={18} color="var(--clr-danger)" />}
                  </td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.875rem', color: 'var(--clr-text)' }}>⭐ {p.rating}</td>
                  <td style={{ padding: '14px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn btn-ghost btn-icon" style={{ width: 30, height: 30 }}><Eye size={14} /></button>
                      <button className="btn btn-ghost btn-icon" style={{ width: 30, height: 30, color: 'var(--clr-danger)' }} onClick={() => removeProperty(p.id)}><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Layout>
  );
}
