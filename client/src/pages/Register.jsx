import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, Eye, EyeOff, User, Phone, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'buyer' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error('Please fill all required fields'); return; }
    setLoading(true);
    try {
      const user = await register(form);
      toast.success(`Welcome to PropConnect AI, ${user.name.split(' ')[0]}!`);
      navigate(user.role === 'owner' ? '/owner/dashboard' : user.role === 'broker' ? '/broker/dashboard' : '/dashboard');
    } catch {
      toast.error('Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--clr-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-200px', right: '-200px', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-200px', left: '-200px', width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 460, position: 'relative', zIndex: 1 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px var(--clr-primary-glow)' }}>
              <Building2 size={22} color="#fff" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.3rem' }}>PropConnect AI</span>
          </Link>
          <h2 style={{ marginTop: 24, marginBottom: 8, fontSize: '1.75rem' }}>Create Your Account</h2>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>Join 8,200+ users finding their dream properties</p>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 32 }}>
          {/* Role selector */}
          <div style={{ marginBottom: 24 }}>
            <label className="label">I am a...</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {[{ value: 'buyer', label: '🏠 Buyer/Tenant' }, { value: 'broker', label: '👔 Broker' }, { value: 'owner', label: '🔑 Owner' }].map(r => (
                <button key={r.value} type="button"
                  onClick={() => setForm(f => ({ ...f, role: r.value }))}
                  style={{ flex: 1, padding: '10px 8px', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', fontWeight: 600, border: '1.5px solid', borderColor: form.role === r.value ? 'var(--clr-primary)' : 'var(--clr-border)', background: form.role === r.value ? 'var(--clr-primary-glow)' : 'transparent', color: form.role === r.value ? 'var(--clr-primary-light)' : 'var(--clr-text-muted)', cursor: 'pointer', transition: 'all 0.2s' }}>
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label className="label">Full Name *</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
                <input className="input" style={{ paddingLeft: 40 }} type="text" placeholder="Aarav Patel" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
              </div>
            </div>

            <div>
              <label className="label">Email Address *</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
                <input className="input" style={{ paddingLeft: 40 }} type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
              </div>
            </div>

            <div>
              <label className="label">Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
                <input className="input" style={{ paddingLeft: 40 }} type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              </div>
            </div>

            <div>
              <label className="label">Password *</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
                <input className="input" style={{ paddingLeft: 40, paddingRight: 44 }} type={showPass ? 'text' : 'password'} placeholder="Min. 8 characters" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--clr-text-subtle)' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading} style={{ marginTop: 4, padding: '13px', fontSize: '0.95rem' }}>
              {loading
                ? <div className="animate-spin" style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTop: '2px solid #fff', borderRadius: '50%' }} />
                : <><ArrowRight size={18} /> Create Account Free</>}
            </button>

            <p style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)', textAlign: 'center' }}>
              By registering, you agree to our Terms of Service and Privacy Policy
            </p>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 24, fontSize: '0.875rem', color: 'var(--clr-text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--clr-primary)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
