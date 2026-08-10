import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import {
  Home, Building2, MessageSquare, Bot, Calendar,
  BarChart3, Settings, LogOut, User, Shield, GitCompare, Bell, X
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard',      icon: Home,         label: 'Dashboard' },
  { to: '/properties',     icon: Building2,    label: 'Properties' },
  { to: '/compare',        icon: GitCompare,   label: 'Compare' },
  { to: '/chat',           icon: MessageSquare,label: 'Messages' },
  { to: '/ai-assistant',   icon: Bot,          label: 'AI Assistant' },
  { to: '/bookings',       icon: Calendar,     label: 'Bookings' },
];

const BROKER_ITEMS = [
  { to: '/broker/dashboard', icon: BarChart3, label: 'Broker Analytics' },
];

const OWNER_ITEMS = [
  { to: '/owner/dashboard', icon: Building2, label: 'Owner Portal' },
];

const ADMIN_ITEMS = [
  { to: '/admin', icon: Shield, label: 'Admin Panel' },
];

export default function Sidebar() {
  const { user, logout, switchRole } = useAuth();
  const { unreadCount, sidebarOpen, setSidebarOpen } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const extraItems = user?.role === 'admin'
    ? [...BROKER_ITEMS, ...OWNER_ITEMS, ...ADMIN_ITEMS]
    : user?.role === 'broker'
    ? BROKER_ITEMS
    : user?.role === 'owner'
    ? OWNER_ITEMS
    : [];

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, backdropFilter: 'blur(4px)' }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar${sidebarOpen ? ' open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo" style={{ borderBottom: '1px solid var(--clr-border)', gap: 'var(--space-3)' }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 15px var(--clr-primary-glow)' }}>
            <Building2 size={20} color="#fff" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: 'var(--clr-text)' }}>PropConnect</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-subtle)', fontWeight: 600 }}>SMART REAL ESTATE</div>
          </div>
        </div>

        {/* User preview */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="avatar avatar-md">{user?.avatar || 'AP'}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--clr-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'Aarav Patel'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
              <span className={`badge badge-${user?.role === 'admin' ? 'danger' : user?.role === 'broker' ? 'primary' : user?.role === 'owner' ? 'warning' : 'accent'}`} style={{ fontSize: '0.65rem', padding: '1px 7px' }}>
                {user?.role?.toUpperCase() || 'BUYER'}
              </span>
            </div>
          </div>
        </div>

        {/* Main Nav */}
        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Navigation</div>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {to === '/chat' && unreadCount > 0 && (
                <span className="sidebar-badge">{unreadCount}</span>
              )}
            </NavLink>
          ))}

          {extraItems.length > 0 && (
            <>
              <div className="sidebar-section-title" style={{ marginTop: 12 }}>Specialized Portals</div>
              {extraItems.map(({ to, icon: Icon, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Demo Role Switcher */}
        <div style={{ padding: '0 12px 8px' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--clr-text-subtle)', padding: '4px 4px', marginBottom: 6 }}>🎭 Demo: Switch Role</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
            {['buyer', 'broker', 'owner', 'admin'].map(role => (
              <button
                key={role}
                onClick={() => {
                  switchRole(role);
                  setSidebarOpen(false);
                  navigate(role === 'owner' ? '/owner/dashboard' : role === 'broker' ? '/broker/dashboard' : role === 'admin' ? '/admin' : '/dashboard');
                }}
                style={{
                  padding: '5px 0', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem', fontWeight: 600,
                  border: '1.5px solid',
                  borderColor: user?.role === role ? 'var(--clr-primary)' : 'var(--clr-border)',
                  background: user?.role === role ? 'var(--clr-primary-glow)' : 'transparent',
                  color: user?.role === role ? 'var(--clr-primary-light)' : 'var(--clr-text-muted)',
                  cursor: 'pointer', textTransform: 'capitalize',
                }}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="sidebar-footer">
          <NavLink to="/profile" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`} onClick={() => setSidebarOpen(false)}>
            <User size={18} />
            <span>Profile</span>
          </NavLink>
          <button className="sidebar-link" style={{ color: 'var(--clr-danger)' }} onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
