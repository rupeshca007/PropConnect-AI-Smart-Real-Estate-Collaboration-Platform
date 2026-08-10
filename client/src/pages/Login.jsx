import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoRole, setDemoRole] = useState('buyer');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(form.email, form.password, demoRole);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'broker' || user.role === 'admin' ? '/broker/dashboard' : '/dashboard');
    } catch {
      toast.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (role) => {
    setLoading(true);
    const creds = { 
      buyer: { email: 'demo@propconnect.ai', password: 'demo' }, 
      broker: { email: 'broker@propconnect.ai', password: 'demo' }, 
      owner: { email: 'owner@propconnect.ai', password: 'demo' },
      admin: { email: 'admin@propconnect.ai', password: 'demo' } 
    };
    try {
      const user = await login(creds[role].email, creds[role].password, role);
      toast.success(`Logged in as ${role}!`);
      navigate(role === 'buyer' ? '/dashboard' : role === 'broker' ? '/broker/dashboard' : role === 'owner' ? '/owner/dashboard' : '/admin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--clr-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)', position: 'relative', overflow: 'hidden' }}>
      {/* Background */}
      <div style={{ position: 'absolute', top: '-200px', left: '-200px', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-200px', right: '-200px', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px var(--clr-primary-glow)' }}>
              <Building2 size={22} color="#fff" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.3rem' }}>PropConnect AI</span>
          </Link>
          <h2 style={{ marginTop: 24, marginBottom: 8, fontSize: '1.75rem' }}>Welcome Back</h2>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>Sign in to your account to continue</p>
        </div>

        {/* Demo quick login */}
        <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 'var(--radius-lg)', padding: '16px 20px', marginBottom: 24 }}>
          <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--clr-accent)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            🎭 Demo Quick Login — Select your role:
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            {['buyer', 'broker', 'owner', 'admin'].map(role => (
              <button key={role} onClick={() => quickLogin(role)} disabled={loading}
                style={{ flex: 1, padding: '8px 0', borderRadius: 'var(--radius-md)', fontSize: '0.78rem', fontWeight: 600, border: '1.5px solid var(--clr-border)', background: 'var(--clr-surface)', color: 'var(--clr-text-muted)', cursor: 'pointer', transition: 'all 0.2s', textTransform: 'capitalize' }}
                onMouseEnter={e => { e.target.style.borderColor = 'var(--clr-primary)'; e.target.style.color = 'var(--clr-primary-light)'; }}
                onMouseLeave={e => { e.target.style.borderColor = 'var(--clr-border)'; e.target.style.color = 'var(--clr-text-muted)'; }}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label className="label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
                <input className="input" style={{ paddingLeft: 40 }} type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
                <input className="input" style={{ paddingLeft: 40, paddingRight: 44 }} type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clr-text-subtle)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 4, padding: '13px', fontSize: '0.95rem' }}>
              {loading ? <div className="animate-spin" style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%' }} /> : <><ArrowRight size={18} /> Sign In</>}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.875rem', color: 'var(--clr-text-muted)' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--clr-primary)', fontWeight: 600 }}>Create one free</Link>
        </p>
      </div>
    </div>
  );
}
