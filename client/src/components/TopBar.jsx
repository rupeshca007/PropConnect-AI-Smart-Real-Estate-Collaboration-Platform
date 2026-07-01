import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Search, Menu, X, ChevronDown, Settings, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

export default function TopBar({ title }) {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAllRead, markRead, setSidebarOpen } = useApp();
  const [showNotif, setShowNotif] = useState(false);
  const [showUser, setShowUser] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const notifRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (userRef.current && !userRef.current.contains(e.target)) setShowUser(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const handleSearch = (e) => {
    if (e.key === 'Enter' && search.trim()) {
      navigate(`/properties?q=${encodeURIComponent(search)}`);
      setSearch('');
    }
  };

  return (
    <header className="topbar">
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
        {/* Mobile menu toggle */}
        <button className="btn btn-ghost btn-icon" style={{ display: 'none' }} id="sidebar-toggle" onClick={() => setSidebarOpen(true)}>
          <Menu size={20} />
        </button>

        <div>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--clr-text)', fontFamily: 'var(--font-display)' }}>{title}</h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)', margin: 0 }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        {/* Search */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, color: 'var(--clr-text-subtle)' }} />
          <input
            className="input"
            style={{ paddingLeft: 36, width: 220, fontSize: '0.85rem', borderRadius: 'var(--radius-full)' }}
            placeholder="Search properties..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={handleSearch}
          />
        </div>

        {/* Notifications */}
        <div className="dropdown" ref={notifRef}>
          <button
            className="btn btn-ghost btn-icon"
            style={{ position: 'relative' }}
            onClick={() => { setShowNotif(!showNotif); setShowUser(false); }}
            id="notification-btn"
          >
            <Bell size={20} />
            {unreadCount > 0 && <span className="notif-dot" />}
          </button>

          {showNotif && (
            <div className="dropdown-menu" style={{ width: 340, right: 0 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Notifications</span>
                <button onClick={markAllRead} style={{ fontSize: '0.75rem', color: 'var(--clr-primary)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Mark all read</button>
              </div>
              <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                {notifications.map(n => (
                  <div
                    key={n.id}
                    onClick={() => markRead(n.id)}
                    style={{
                      padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid var(--clr-border)',
                      background: n.read ? 'transparent' : 'rgba(59,130,246,0.04)',
                      display: 'flex', gap: 12, alignItems: 'flex-start', transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--clr-surface-hover)'}
                    onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(59,130,246,0.04)'}
                  >
                    <span style={{ fontSize: '1.25rem' }}>{n.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--clr-text)', display: 'flex', alignItems: 'center', gap: 6 }}>
                        {n.title}
                        {!n.read && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--clr-primary)', flexShrink: 0 }} />}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)', marginTop: 2 }}>{n.desc}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--clr-text-subtle)', marginTop: 4 }}>{n.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User menu */}
        <div className="dropdown" ref={userRef}>
          <button
            style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--clr-surface)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-full)', padding: '5px 14px 5px 5px', cursor: 'pointer' }}
            onClick={() => { setShowUser(!showUser); setShowNotif(false); }}
            id="user-menu-btn"
          >
            <div className="avatar avatar-sm">{user?.avatar}</div>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--clr-text)' }}>{user?.name?.split(' ')[0]}</span>
            <ChevronDown size={14} style={{ color: 'var(--clr-text-muted)' }} />
          </button>

          {showUser && (
            <div className="dropdown-menu">
              <div style={{ padding: '8px 14px 12px', borderBottom: '1px solid var(--clr-border)', marginBottom: 4 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{user?.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--clr-text-muted)' }}>{user?.email}</div>
              </div>
              <div className="dropdown-item" onClick={() => { navigate('/profile'); setShowUser(false); }}><User size={15} /> Profile</div>
              <div className="dropdown-item" onClick={() => setShowUser(false)}><Settings size={15} /> Settings</div>
              <hr style={{ border: 'none', borderTop: '1px solid var(--clr-border)', margin: '4px 0' }} />
              <div className="dropdown-item danger" onClick={handleLogout}><LogOut size={15} /> Sign Out</div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
