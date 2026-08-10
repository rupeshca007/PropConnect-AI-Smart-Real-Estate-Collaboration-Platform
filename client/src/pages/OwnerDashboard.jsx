import { useState } from 'react';
import { 
  Building2, Plus, Users, Eye, CheckCircle2, DollarSign, 
  MapPin, Bed, Bath, Clock, Sparkles, X, ChevronRight 
} from 'lucide-react';
import Layout from '../components/Layout';
import { PROPERTIES } from '../utils/mockData';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function OwnerDashboard() {
  const { user, token } = useAuth();
  const [myProperties, setMyProperties] = useState(PROPERTIES.slice(0, 3));
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    type: 'apartment',
    listingType: 'sale',
    price: '',
    area: '',
    bedrooms: '2',
    bathrooms: '2',
    locality: 'Whitefield',
    address: '',
    description: '',
  });

  const handleCreateProperty = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.area) {
      toast.error('Please fill in all required property details.');
      return;
    }

    const priceNum = Number(formData.price);
    const newProp = {
      id: Date.now().toString(),
      title: formData.title,
      type: formData.type,
      listingType: formData.listingType,
      price: priceNum,
      priceLabel: priceNum >= 10000000 ? `₹${(priceNum/10000000).toFixed(2)} Cr` : `₹${(priceNum/100000).toFixed(0)} Lakh`,
      area: Number(formData.area),
      bedrooms: Number(formData.bedrooms),
      bathrooms: Number(formData.bathrooms),
      locality: formData.locality,
      city: 'Bangalore',
      address: formData.address || `${formData.locality}, Bangalore`,
      lat: 12.9698 + (Math.random() - 0.5) * 0.05,
      lng: 77.7500 + (Math.random() - 0.5) * 0.05,
      description: formData.description || 'Spacious, well-ventilated property with clean title and modern amenities.',
      amenities: ['24x7 Security', 'Power Backup', 'Lift', 'Car Parking'],
      images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
      rating: 4.8,
      livabilityScore: 90,
      verified: true,
      featured: false,
      postedAt: new Date().toISOString(),
      views: 14,
      inquiries: 2,
    };

    try {
      await fetch('/api/properties', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || 'demo_token'}`,
        },
        body: JSON.stringify(newProp),
      });
    } catch {}

    setMyProperties([newProp, ...myProperties]);
    setIsModalOpen(false);
    toast.success('🎉 Property listed successfully! Live for buyers.');
    setFormData({
      title: '',
      type: 'apartment',
      listingType: 'sale',
      price: '',
      area: '',
      bedrooms: '2',
      bathrooms: '2',
      locality: 'Whitefield',
      address: '',
      description: '',
    });
  };

  return (
    <Layout title="Owner Portal">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Welcome banner */}
        <div style={{ padding: '24px 28px', background: 'linear-gradient(135deg, rgba(59,130,246,0.15), rgba(16,185,129,0.1))', borderRadius: 'var(--radius-xl)', border: '1px solid var(--clr-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <span className="badge badge-accent">Property Owner Portal</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--clr-text-subtle)' }}>Verified Direct Seller</span>
            </div>
            <h2 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--clr-text)' }}>Welcome, {user?.name || 'Property Owner'}!</h2>
            <p style={{ margin: '4px 0 0', color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>Manage your direct listings, track buyer interest, and schedule verified property visits.</p>
          </div>
          <button
            className="btn btn-primary"
            style={{ gap: 8, padding: '10px 20px', boxShadow: '0 4px 15px var(--clr-primary-glow)' }}
            onClick={() => setIsModalOpen(true)}
            id="owner-add-property-btn"
          >
            <Plus size={18} /> Post New Property
          </button>
        </div>

        {/* Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { label: 'Active Listings', value: myProperties.length, icon: Building2, color: 'var(--clr-primary)' },
            { label: 'Total Views', value: '1,420', icon: Eye, color: 'var(--clr-accent)' },
            { label: 'Buyer Inquiries', value: '18', icon: Users, color: '#f59e0b' },
            { label: 'Visit Requests', value: '6 Scheduled', icon: Clock, color: '#8b5cf6' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} style={{ padding: 18, background: 'var(--clr-bg-2)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--clr-border)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
                <Icon size={22} />
              </div>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--clr-text-subtle)', fontWeight: 600, textTransform: 'uppercase' }}>{label}</div>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--clr-text)', marginTop: 2 }}>{value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* My Listed Properties */}
        <div style={{ background: 'var(--clr-bg-2)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--clr-border)', padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--clr-text)' }}>Your Listed Properties</h3>
            <span style={{ fontSize: '0.82rem', color: 'var(--clr-text-subtle)' }}>{myProperties.length} active listings</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
            {myProperties.map((p) => (
              <div key={p.id} style={{ background: 'var(--clr-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--clr-border)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ height: 160, position: 'relative' }}>
                  <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <span className="badge badge-accent" style={{ position: 'absolute', top: 10, left: 10, fontSize: '0.75rem' }}>Active Listing</span>
                  <span style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,0.7)', color: '#fff', padding: '3px 8px', borderRadius: 6, fontSize: '0.8rem', fontWeight: 700 }}>
                    {p.priceLabel}
                  </span>
                </div>
                <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ margin: '0 0 6px', fontSize: '0.95rem', color: 'var(--clr-text)' }}>{p.title}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--clr-text-muted)', fontSize: '0.8rem', marginBottom: 12 }}>
                      <MapPin size={13} /> {p.locality}, Bangalore
                    </div>
                    <div style={{ display: 'flex', gap: 12, fontSize: '0.8rem', color: 'var(--clr-text-subtle)' }}>
                      <span>🛏️ {p.bedrooms} BHK</span>
                      <span>📐 {p.area} sqft</span>
                      <span>⭐ {p.livabilityScore}% Livability</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--clr-border)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--clr-accent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <CheckCircle2 size={13} /> Verified Owner
                    </span>
                    <button className="btn btn-ghost btn-sm" style={{ gap: 4, fontSize: '0.8rem' }} onClick={() => toast.success('Viewing listing analytics')}>
                      Analytics <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Property Modal */}
      {isModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto', background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--clr-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building2 size={20} color="var(--clr-primary)" />
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>List New Property</h3>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setIsModalOpen(false)}><X size={18} /></button>
            </div>

            <form onSubmit={handleCreateProperty} style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Property Title *</label>
                <input
                  className="input"
                  placeholder="e.g. Spacious 3 BHK Apartment in Whitefield"
                  value={formData.title}
                  onChange={e => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Listing Purpose</label>
                  <select className="select" value={formData.listingType} onChange={e => setFormData({ ...formData, listingType: e.target.value })}>
                    <option value="sale">For Sale</option>
                    <option value="rent">For Rent</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Property Type</label>
                  <select className="select" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                    <option value="apartment">Apartment</option>
                    <option value="villa">Villa</option>
                    <option value="house">Independent House</option>
                    <option value="penthouse">Penthouse</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Price (₹) *</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="e.g. 7500000"
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Super Area (sqft) *</label>
                  <input
                    type="number"
                    className="input"
                    placeholder="e.g. 1250"
                    value={formData.area}
                    onChange={e => setFormData({ ...formData, area: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Bedrooms</label>
                  <select className="select" value={formData.bedrooms} onChange={e => setFormData({ ...formData, bedrooms: e.target.value })}>
                    <option value="1">1 BHK</option>
                    <option value="2">2 BHK</option>
                    <option value="3">3 BHK</option>
                    <option value="4">4+ BHK</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Locality</label>
                  <select className="select" value={formData.locality} onChange={e => setFormData({ ...formData, locality: e.target.value })}>
                    <option value="Whitefield">Whitefield</option>
                    <option value="Koramangala">Koramangala</option>
                    <option value="HSR Layout">HSR Layout</option>
                    <option value="Indiranagar">Indiranagar</option>
                    <option value="Electronic City">Electronic City</option>
                    <option value="Sarjapur Road">Sarjapur Road</option>
                    <option value="MG Road">MG Road</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text-subtle)', marginBottom: 6, display: 'block' }}>Full Address</label>
                <input
                  className="input"
                  placeholder="e.g. Prestige Shantiniketan, Whitefield Main Road"
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '8px 24px' }}>Publish Listing</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
