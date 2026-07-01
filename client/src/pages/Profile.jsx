import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Edit3, Save, Heart, Search, Bell, Shield, LogOut, Camera } from 'lucide-react';
import Layout from '../components/Layout';
import PropertyCard from '../components/PropertyCard';
import { useAuth } from '../context/AuthContext';
import { PROPERTIES } from '../utils/mockData';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '' });
  const [activeTab, setActiveTab] = useState('saved');

  const savedProps = PROPERTIES.filter(p => user?.savedProperties?.includes(p.id));

  const handleSave = () => {
    toast.success('Profile updated!');
    setEditing(false);
  };

  const SAVED_SEARCHES = user?.savedSearches || [];

  return (
    <Layout title="My Profile">
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 'var(--space-8)', alignItems: 'flex-start' }}>
        {/* Left: profile card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
          <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 28, textAlign: 'center' }}>
            <div style={{ position: 'relative', display: 'inline-block', marginBottom: 16 }}>
              <div className="avatar avatar-xl" style={{ background: 'var(--grad-primary)', margin: '0 auto', fontSize: '1.5rem' }}>{user?.avatar}</div>
              <button style={{ position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: '50%', background: 'var(--clr-primary)', border: '2px solid var(--clr-bg-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Camera size={13} color="#fff" />
              </button>
            </div>

            <h3 style={{ color: 'var(--clr-text)', marginBottom: 4 }}>{user?.name}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--clr-text-muted)', marginBottom: 12 }}>{user?.email}</p>
            <span className={`badge badge-${user?.role === 'admin' ? 'danger' : user?.role === 'broker' ? 'accent' : 'primary'}`}>
              {user?.role?.toUpperCase()}
            </span>

            <hr className="divider" style={{ margin: '20px 0' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, textAlign: 'left' }}>
              {[
                { icon: Heart, label: 'Saved Properties', value: savedProps.length },
                { icon: Search, label: 'Saved Searches', value: SAVED_SEARCHES.length },
                { icon: Bell, label: 'Notifications', value: 5 },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--clr-text-muted)' }}>
                    <Icon size={15} color="var(--clr-primary)" /> {label}
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--clr-text)', fontSize: '0.9rem' }}>{value}</span>
                </div>
              ))}
            </div>

            <button className="btn btn-ghost" style={{ width: '100%', marginTop: 16, color: 'var(--clr-danger)' }} onClick={() => { logout(); navigate('/'); }}>
              <LogOut size={16} /> Sign Out
            </button>
          </div>

          {/* Verification badge */}
          <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-lg)', padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Shield size={16} color="var(--clr-accent)" />
              <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--clr-accent)' }}>Account Verified</span>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--clr-text-muted)', lineHeight: 1.5 }}>Your email address and phone number are verified. Your account is trusted on the platform.</p>
          </div>
        </div>

        {/* Right: content */}
        <div>
          {/* Edit profile */}
          <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 28, marginBottom: 'var(--space-6)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <h3 style={{ color: 'var(--clr-text)' }}>Personal Information</h3>
              <button className={`btn btn-sm ${editing ? 'btn-primary' : 'btn-ghost'}`} onClick={editing ? handleSave : () => setEditing(true)}>
                {editing ? <><Save size={14} /> Save</> : <><Edit3 size={14} /> Edit</>}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-5)' }}>
              {[
                { icon: User, label: 'Full Name', key: 'name', type: 'text' },
                { icon: Mail, label: 'Email', key: 'email', type: 'email' },
                { icon: Phone, label: 'Phone', key: 'phone', type: 'tel' },
              ].map(({ icon: Icon, label, key, type }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <div style={{ position: 'relative' }}>
                    <Icon size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
                    <input
                      type={type}
                      className="input"
                      style={{ paddingLeft: 36 }}
                      value={form[key]}
                      onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      disabled={!editing}
                    />
                  </div>
                </div>
              ))}
              <div>
                <label className="label">Account Role</label>
                <input className="input" value={user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)} disabled style={{ textTransform: 'capitalize' }} />
              </div>
            </div>
          </div>

          {/* Tabs: Saved / Searches */}
          <div className="tabs" style={{ marginBottom: 'var(--space-5)', width: 'fit-content' }}>
            {[['saved', `Saved (${savedProps.length})`], ['searches', `Saved Searches (${SAVED_SEARCHES.length})`]].map(([v, l]) => (
              <button key={v} className={`tab${activeTab === v ? ' active' : ''}`} onClick={() => setActiveTab(v)}>{l}</button>
            ))}
          </div>

          {activeTab === 'saved' && (
            savedProps.length === 0
              ? <div style={{ textAlign: 'center', padding: '40px', color: 'var(--clr-text-muted)' }}>No saved properties yet. Browse and click ❤️ to save.</div>
              : <div className="property-grid">{savedProps.map(p => <PropertyCard key={p.id} property={p} />)}</div>
          )}

          {activeTab === 'searches' && (
            SAVED_SEARCHES.length === 0
              ? <div style={{ textAlign: 'center', padding: '40px', color: 'var(--clr-text-muted)' }}>No saved searches yet.</div>
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {SAVED_SEARCHES.map(s => (
                    <div key={s.id} style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--clr-text)', marginBottom: 4 }}>{s.label}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--clr-text-subtle)' }}>
                          {Object.entries(s.criteria).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                        </div>
                      </div>
                      <button className="btn btn-primary btn-sm" onClick={() => navigate('/properties')}>Search Now</button>
                    </div>
                  ))}
                </div>
              )
          )}
        </div>
      </div>
    </Layout>
  );
}
