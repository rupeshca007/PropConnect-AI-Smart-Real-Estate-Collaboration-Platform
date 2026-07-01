import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, Bot, MessageSquare, BarChart3, Shield, Zap, MapPin, Star, ArrowRight, CheckCircle, Users, TrendingUp, Award, Search, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PROPERTIES } from '../utils/mockData';
import PropertyCard from '../components/PropertyCard';

const STATS = [
  { value: '12,500+', label: 'Properties Listed', icon: Building2 },
  { value: '8,200+', label: 'Happy Customers', icon: Users },
  { value: '₹2,400 Cr', label: 'Worth Transacted', icon: TrendingUp },
  { value: '4.9★', label: 'Average Rating', icon: Award },
];

const FEATURES = [
  { icon: Bot, title: 'AI Property Assistant', desc: 'Chat with our AI to find the perfect property. Ask in plain English — "2 BHK under ₹70L near metro in Whitefield"', color: '#3b82f6', gradient: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' },
  { icon: MessageSquare, title: 'Real-Time Collaboration', desc: 'Chat with brokers, share media, get instant responses. Like WhatsApp — but built for real estate.', color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #3b82f6)' },
  { icon: BarChart3, title: 'Smart Analytics', desc: 'Broker dashboards, market trends, price prediction ML model, and livability scores for every property.', color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
  { icon: MapPin, title: 'Interactive Maps', desc: 'Visualize properties with nearby metro, hospitals, schools, and restaurants. Distance calculator included.', color: '#8b5cf6', gradient: 'linear-gradient(135deg, #8b5cf6, #ec4899)' },
  { icon: Shield, title: 'Verified Properties', desc: 'AI-powered OCR document verification ensures every property listing is authentic and fraud-free.', color: '#ec4899', gradient: 'linear-gradient(135deg, #ec4899, #f59e0b)' },
  { icon: Zap, title: 'Instant Booking', desc: 'Book property visits in real-time. Brokers set slots, buyers book instantly with calendar integration.', color: '#06b6d4', gradient: 'linear-gradient(135deg, #06b6d4, #10b981)' },
];

const TESTIMONIALS = [
  { name: 'Aarav Patel', role: 'Software Engineer', rating: 5, text: 'Found my dream 3 BHK in Whitefield within 2 days! The AI assistant understood exactly what I wanted and the broker chat was seamless.', avatar: 'AP' },
  { name: 'Sneha Joshi', role: 'Product Manager', rating: 5, text: 'The property comparison tool saved me weeks of research. Compared 4 properties side-by-side with EMI, livability score — everything!', avatar: 'SJ' },
  { name: 'Rohan Verma', role: 'Broker', rating: 5, text: 'My conversion rate went from 12% to 24% after using PropConnect AI. The analytics dashboard is a game-changer for my business.', avatar: 'RV' },
];

const LOCALITIES = [
  { name: 'Whitefield', count: 234, img: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=400', trend: '+15%' },
  { name: 'Koramangala', count: 189, img: 'https://images.unsplash.com/photo-1524230572899-a752b3835840?w=400', trend: '+12%' },
  { name: 'HSR Layout', count: 156, img: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=400', trend: '+8%' },
  { name: 'Indiranagar', count: 142, img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=400', trend: '+18%' },
];

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const t = setInterval(() => setActiveTestimonial(i => (i + 1) % TESTIMONIALS.length), 4000);
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(user ? `/properties?q=${encodeURIComponent(searchQuery)}` : '/login');
  };

  return (
    <div style={{ background: 'var(--clr-bg)', minHeight: '100vh' }}>
      {/* ── NAVBAR ── */}
      <nav className="landing-nav" style={{ boxShadow: scrolled ? 'var(--shadow-lg)' : 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px var(--clr-primary-glow)' }}>
            <Building2 size={18} color="#fff" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.15rem' }}>
            PropConnect<span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}> AI</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/register')}>Get Started Free</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="hero">
        {/* Background orbs */}
        <div className="hero-orb" style={{ width: 600, height: 600, top: '-200px', left: '-200px', background: 'radial-gradient(circle, rgba(59,130,246,0.3) 0%, transparent 70%)' }} />
        <div className="hero-orb" style={{ width: 500, height: 500, bottom: '-150px', right: '-150px', background: 'radial-gradient(circle, rgba(139,92,246,0.3) 0%, transparent 70%)' }} />
        <div className="hero-orb" style={{ width: 300, height: 300, top: '40%', right: '20%', background: 'radial-gradient(circle, rgba(16,185,129,0.2) 0%, transparent 70%)' }} />
        <div className="hero-grid" />

        <div className="container" style={{ position: 'relative', zIndex: 1, paddingTop: 'var(--nav-height)', textAlign: 'center' }}>
          {/* Badge */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 'var(--radius-full)', padding: '6px 18px', marginBottom: 28 }}>
            <Zap size={14} color="var(--clr-primary)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-primary-light)' }}>Powered by Gemini AI + Socket.IO</span>
          </div>

          <h1 style={{ maxWidth: 800, margin: '0 auto 20px', lineHeight: 1.1 }}>
            Find Your Dream Property with{' '}
            <span style={{ background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AI-Powered</span>
            {' '}Intelligence
          </h1>

          <p style={{ fontSize: '1.15rem', maxWidth: 620, margin: '0 auto 40px', color: 'var(--clr-text-muted)', lineHeight: 1.7 }}>
            The complete real estate platform for buyers, brokers, and owners. Real-time chat, AI recommendations, property comparison, and instant visit booking — all in one place.
          </p>

          {/* Search bar */}
          <form onSubmit={handleSearch} style={{ maxWidth: 640, margin: '0 auto 20px' }}>
            <div className="search-bar" style={{ padding: '8px 8px 8px 24px' }}>
              <Search size={20} style={{ color: 'var(--clr-text-subtle)', flexShrink: 0 }} />
              <input
                className="input"
                style={{ border: 'none', background: 'transparent', padding: '6px 0', fontSize: '1rem', flex: 1 }}
                placeholder="Try: 2 BHK under ₹70L in Whitefield..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" style={{ borderRadius: 'var(--radius-md)', whiteSpace: 'nowrap' }}>
                Search Properties <ArrowRight size={16} />
              </button>
            </div>
          </form>

          {/* Quick tags */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 60 }}>
            {['2 BHK Under ₹60L', '3 BHK Near Metro', 'Luxury Villas', 'Fully Furnished Rentals'].map(t => (
              <button key={t} onClick={() => { setSearchQuery(t); }} style={{ padding: '5px 14px', borderRadius: 'var(--radius-full)', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--clr-border)', color: 'var(--clr-text-muted)', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.target.style.borderColor = 'var(--clr-primary)'; e.target.style.color = 'var(--clr-primary-light)'; }}
                onMouseLeave={e => { e.target.style.borderColor = 'var(--clr-border)'; e.target.style.color = 'var(--clr-text-muted)'; }}>
                {t}
              </button>
            ))}
          </div>

          {/* CTA buttons */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 80 }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
              Start Free Today <ArrowRight size={18} />
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => navigate('/login')}>
              View Demo <ChevronRight size={18} />
            </button>
          </div>

          {/* Floating cards preview */}
          <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
            {PROPERTIES.slice(0, 3).map((p, i) => (
              <div key={p.id} style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', animation: `float ${3 + i * 0.5}s ease-in-out infinite`, animationDelay: `${i * 0.3}s` }}>
                <img src={p.images[0]} alt={p.title} style={{ width: '100%', height: 120, objectFit: 'cover', display: 'block' }} onError={e => e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'} />
                <div style={{ padding: '10px 14px' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--clr-primary-light)' }}>{p.priceLabel}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--clr-text-muted)' }}>{p.locality} · {p.bedrooms} BHK</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section style={{ padding: 'var(--space-16) 0', background: 'linear-gradient(135deg, rgba(59,130,246,0.05) 0%, transparent 50%, rgba(139,92,246,0.05) 100%)', borderTop: '1px solid var(--clr-border)', borderBottom: '1px solid var(--clr-border)' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-8)' }}>
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', fontWeight: 900, background: 'var(--grad-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{value}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--clr-text-muted)', marginTop: 4 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="section" id="features">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 'var(--space-16)' }}>
            <span className="badge badge-primary" style={{ marginBottom: 16 }}>✨ Platform Features</span>
            <h2>Everything You Need in One Platform</h2>
            <p style={{ maxWidth: 560, margin: '12px auto 0', fontSize: '1.05rem' }}>From AI-powered search to real-time broker chat, PropConnect AI has every tool you need to find, compare, and close property deals.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-6)' }}>
            {FEATURES.map(({ icon: Icon, title, desc, color, gradient }) => (
              <div key={title} className="card" style={{ padding: 'var(--space-6)' }}>
                <div className="feature-icon" style={{ background: gradient.replace('linear-gradient(135deg, ', 'linear-gradient(135deg, ').replace(')', ', opacity 0.15)'), opacity: 1 }}>
                  <div style={{ width: 56, height: 56, borderRadius: 'var(--radius-lg)', background: `${gradient}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 4px 20px ${color}40` }}>
                    <Icon size={24} color="#fff" />
                  </div>
                </div>
                <h3 style={{ fontSize: '1.1rem', marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED PROPERTIES ── */}
      <section className="section" style={{ background: 'var(--clr-bg-2)' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-10)' }}>
            <div>
              <span className="badge badge-accent" style={{ marginBottom: 12 }}>🏡 Featured Listings</span>
              <h2>Top Properties in Bangalore</h2>
            </div>
            <button className="btn btn-outline" onClick={() => navigate('/properties')}>View All <ArrowRight size={16} /></button>
          </div>
          <div className="property-grid">
            {PROPERTIES.filter(p => p.featured).slice(0, 3).map(p => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ── LOCALITIES ── */}
      <section className="section">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 'var(--space-12)' }}>
            <h2>Explore Top Localities</h2>
            <p style={{ marginTop: 8 }}>Bangalore's most sought-after neighbourhoods</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-5)' }}>
            {LOCALITIES.map(loc => (
              <div key={loc.name} style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', height: 200, cursor: 'pointer' }}
                onClick={() => navigate(`/properties?locality=${loc.name}`)}
                onMouseEnter={e => e.currentTarget.querySelector('img').style.transform = 'scale(1.1)'}
                onMouseLeave={e => e.currentTarget.querySelector('img').style.transform = 'scale(1)'}
              >
                <img src={loc.img} alt={loc.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }} onError={e => e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)' }} />
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '16px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem' }}>{loc.name}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                    <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>{loc.count} properties</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--clr-accent)', fontWeight: 700 }}>{loc.trend} YoY</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── AI SECTION ── */}
      <section className="section" style={{ background: 'var(--clr-bg-2)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: '5%', top: '10%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-16)', alignItems: 'center' }}>
            <div>
              <span className="badge badge-purple" style={{ marginBottom: 20 }}>🤖 AI Assistant</span>
              <h2 style={{ marginBottom: 20 }}>Ask Our AI Anything About Properties</h2>
              <p style={{ fontSize: '1rem', lineHeight: 1.7, marginBottom: 24 }}>
                Our AI understands natural language. Ask it to find properties, compare options, predict prices, or explain market trends — all in plain English.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
                {[
                  '"Show me 2 BHK under ₹70L near Whitefield metro"',
                  '"Which property has the best investment potential?"',
                  '"Compare the EMI for HSR vs Koramangala properties"',
                ].map(q => (
                  <div key={q} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', background: 'var(--clr-surface)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-md)' }}>
                    <CheckCircle size={16} color="var(--clr-accent)" />
                    <span style={{ fontSize: '0.875rem', color: 'var(--clr-text-muted)', fontStyle: 'italic' }}>{q}</span>
                  </div>
                ))}
              </div>
              <button className="btn btn-primary" onClick={() => navigate('/register')}>
                Try AI Assistant <Bot size={16} />
              </button>
            </div>

            {/* AI Chat Preview */}
            <div style={{ background: 'var(--clr-bg)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24, boxShadow: 'var(--shadow-xl)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, paddingBottom: 16, borderBottom: '1px solid var(--clr-border)' }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bot size={18} color="#fff" />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>PropConnect AI</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--clr-accent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--clr-accent)', display: 'inline-block' }} />
                    Online · Instant responses
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ alignSelf: 'flex-end', background: 'var(--grad-primary)', color: '#fff', padding: '10px 16px', borderRadius: '16px 16px 4px 16px', fontSize: '0.875rem', maxWidth: '80%' }}>
                  Show me 2 BHK flats under ₹70 lakh near Whitefield
                </div>
                <div style={{ alignSelf: 'flex-start', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: 'var(--clr-text)', padding: '12px 16px', borderRadius: '16px 16px 16px 4px', fontSize: '0.875rem', maxWidth: '90%', lineHeight: 1.6 }}>
                  I found <strong style={{ color: 'var(--clr-primary-light)' }}>12 properties</strong> matching your criteria in Whitefield! Top picks:
                  <br /><br />
                  🏠 <strong>Whitefield 3 BHK</strong> · ₹65L · 1,250 sqft · 92% Livable<br />
                  🏠 <strong>Prestige Sunrise</strong> · ₹68L · 1,100 sqft · 88% Livable
                  <br /><br />
                  Want me to compare these or check EMI options?
                </div>
                <div style={{ alignSelf: 'flex-end', background: 'var(--grad-primary)', color: '#fff', padding: '10px 16px', borderRadius: '16px 16px 4px 16px', fontSize: '0.875rem', maxWidth: '80%' }}>
                  Yes, compare the top 2 for me!
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--clr-primary)', animation: `pulse 1.5s ease ${i * 0.3}s infinite` }} />)}
                  </div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)' }}>AI is analyzing...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="section">
        <div className="container" style={{ textAlign: 'center' }}>
          <h2 style={{ marginBottom: 'var(--space-12)' }}>Loved by Buyers & Brokers</h2>
          <div style={{ maxWidth: 680, margin: '0 auto' }}>
            {TESTIMONIALS.map((t, i) => (
              <div key={i} style={{ display: i === activeTestimonial ? 'block' : 'none', animation: 'fadeIn 0.5s ease' }}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>{"★".repeat(t.rating)}</div>
                <p style={{ fontSize: '1.1rem', lineHeight: 1.8, color: 'var(--clr-text)', marginBottom: 24, fontStyle: 'italic' }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
                  <div className="avatar avatar-md" style={{ background: 'var(--grad-primary)' }}>{t.avatar}</div>
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontWeight: 700, color: 'var(--clr-text)' }}>{t.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--clr-text-muted)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 32 }}>
              {TESTIMONIALS.map((_, i) => (
                <button key={i} onClick={() => setActiveTestimonial(i)} style={{ width: i === activeTestimonial ? 24 : 8, height: 8, borderRadius: 'var(--radius-full)', background: i === activeTestimonial ? 'var(--clr-primary)' : 'var(--clr-border)', border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: 'var(--space-20) 0', position: 'relative', overflow: 'hidden', background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(59,130,246,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div className="container" style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
          <h2 style={{ marginBottom: 16 }}>Ready to Find Your Perfect Property?</h2>
          <p style={{ fontSize: '1.05rem', marginBottom: 40 }}>Join 8,200+ users who found their dream homes with PropConnect AI</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={() => navigate('/register')}>
              Create Free Account <ArrowRight size={18} />
            </button>
            <button className="btn btn-outline btn-lg" onClick={() => navigate('/login')}>
              Sign In
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ padding: 'var(--space-12) 0', borderTop: '1px solid var(--clr-border)' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--grad-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Building2 size={16} color="#fff" />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800 }}>PropConnect AI</span>
            </div>
            <div style={{ color: 'var(--clr-text-subtle)', fontSize: '0.85rem' }}>
              © 2026 PropConnect AI. Built with ❤️ for the PropTech industry.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
