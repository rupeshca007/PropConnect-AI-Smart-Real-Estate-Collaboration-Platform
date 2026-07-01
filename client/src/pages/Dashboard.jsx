import { useNavigate } from 'react-router-dom';
import { Building2, MessageSquare, Calendar, Bot, Heart, TrendingUp, ArrowRight, Star } from 'lucide-react';
import Layout from '../components/Layout';
import PropertyCard from '../components/PropertyCard';
import { useAuth } from '../context/AuthContext';
import { PROPERTIES, BROKER_ANALYTICS } from '../utils/mockData';

const QUICK_ACTIONS = [
  { icon: Building2, label: 'Browse Properties', to: '/properties', color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' },
  { icon: Bot, label: 'Ask AI Assistant', to: '/ai-assistant', color: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)' },
  { icon: MessageSquare, label: 'Open Messages', to: '/chat', color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #3b82f6)' },
  { icon: Calendar, label: 'My Bookings', to: '/bookings', color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const savedProps = PROPERTIES.filter(p => user?.savedProperties?.includes(p.id));
  const recentProps = PROPERTIES.slice(0, 3);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const formatCurrency = (n) => {
    if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)} Cr`;
    if (n >= 100000) return `₹${(n / 100000).toFixed(0)}L`;
    return `₹${n.toLocaleString('en-IN')}`;
  };

  return (
    <Layout title="Dashboard">
      {/* Greeting banner */}
      <div style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1) 0%, rgba(139,92,246,0.1) 100%)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 'var(--radius-xl)', padding: '28px 32px', marginBottom: 'var(--space-8)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: 0, top: 0, width: 300, height: '100%', background: 'radial-gradient(ellipse at right, rgba(139,92,246,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div>
          <p style={{ color: 'var(--clr-primary-light)', fontWeight: 600, marginBottom: 4, fontSize: '0.9rem' }}>{greeting()},</p>
          <h2 style={{ color: 'var(--clr-text)', marginBottom: 8, fontSize: '1.75rem' }}>{user?.name} 👋</h2>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>
            {user?.role === 'broker' ? 'Your clients are waiting. Check your analytics.' : 'Here\'s what\'s happening in your property journey today.'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/ai-assistant')}>
          <Bot size={18} /> Ask AI <ArrowRight size={16} />
        </button>
      </div>

      {/* Stats row */}
      <div className="stats-grid" style={{ marginBottom: 'var(--space-8)' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(59,130,246,0.15)' }}>
            <Heart size={22} color="var(--clr-primary)" />
          </div>
          <div className="stat-value">{savedProps.length}</div>
          <div className="stat-label">Saved Properties</div>
          <div className="stat-change positive">↑ Active wishlist</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)' }}>
            <Calendar size={22} color="var(--clr-accent)" />
          </div>
          <div className="stat-value">2</div>
          <div className="stat-label">Upcoming Visits</div>
          <div className="stat-change positive">↑ This week</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(139,92,246,0.15)' }}>
            <MessageSquare size={22} color="var(--clr-purple)" />
          </div>
          <div className="stat-value">3</div>
          <div className="stat-label">Active Chats</div>
          <div className="stat-change positive">2 unread</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>
            <TrendingUp size={22} color="var(--clr-warning)" />
          </div>
          <div className="stat-value">12%</div>
          <div className="stat-label">Market Growth YoY</div>
          <div className="stat-change positive">↑ Bangalore</div>
        </div>
      </div>

      {/* Quick Actions */}
      <h3 style={{ marginBottom: 'var(--space-5)', color: 'var(--clr-text)' }}>Quick Actions</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)', marginBottom: 'var(--space-10)' }}>
        {QUICK_ACTIONS.map(({ icon: Icon, label, to, gradient, color }) => (
          <button key={to} onClick={() => navigate(to)}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '20px 16px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', transition: 'all 0.25s', textDecoration: 'none' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 30px ${color}30`; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
          >
            <div style={{ width: 52, height: 52, borderRadius: 'var(--radius-md)', background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 4px 15px ${color}40` }}>
              <Icon size={22} color="#fff" />
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--clr-text)' }}>{label}</span>
          </button>
        ))}
      </div>

      {/* Saved Properties */}
      {savedProps.length > 0 && (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
            <h3 style={{ color: 'var(--clr-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Heart size={20} color="var(--clr-danger)" fill="var(--clr-danger)" /> Saved Properties
            </h3>
          </div>
          <div className="property-grid" style={{ marginBottom: 'var(--space-10)' }}>
            {savedProps.map(p => <PropertyCard key={p.id} property={p} />)}
          </div>
        </>
      )}

      {/* Recommended Properties */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
        <h3 style={{ color: 'var(--clr-text)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Star size={20} color="var(--clr-warning)" fill="var(--clr-warning)" /> Recommended for You
        </h3>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/properties')}>View All <ArrowRight size={14} /></button>
      </div>
      <div className="property-grid">
        {recentProps.map(p => <PropertyCard key={p.id} property={p} />)}
      </div>

      {/* Market Insight */}
      <div style={{ marginTop: 'var(--space-10)', background: 'linear-gradient(135deg, rgba(16,185,129,0.06) 0%, rgba(59,130,246,0.06) 100%)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-xl)', padding: '24px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <TrendingUp size={20} color="var(--clr-accent)" />
          <h4 style={{ color: 'var(--clr-text)', margin: 0 }}>Market Intelligence</h4>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-6)' }}>
          {[
            { locality: 'Whitefield', change: '+15.2%', avg: '₹6,550/sqft', trend: 'up' },
            { locality: 'Koramangala', change: '+12.8%', avg: '₹8,200/sqft', trend: 'up' },
            { locality: 'Electronic City', change: '+8.1%', avg: '₹5,100/sqft', trend: 'up' },
          ].map(m => (
            <div key={m.locality} style={{ padding: '16px', background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
              <div style={{ fontWeight: 700, color: 'var(--clr-text)', marginBottom: 6 }}>{m.locality}</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--clr-accent)', fontFamily: 'var(--font-display)' }}>{m.change}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)', marginTop: 4 }}>Avg. {m.avg}</div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
