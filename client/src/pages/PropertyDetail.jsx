import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Heart, MapPin, Bed, Bath, Car, Square, Star, CheckCircle2,
  Share2, Phone, MessageSquare, Calendar, ChevronLeft,
  ChevronRight, Building2, GitCompare, Zap, Shield, Clock,
  Train, Stethoscope, GraduationCap, Utensils, ArrowLeft
} from 'lucide-react';
import Layout from '../components/Layout';
import { PROPERTIES } from '../utils/mockData';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

// Fix Leaflet icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const AMENITY_ICONS = {
  'Swimming Pool': '🏊', 'Gym': '💪', 'Club House': '🏛️', 'Children Play Area': '🎮',
  '24x7 Security': '🔒', 'Power Backup': '⚡', 'Lift': '🛗', 'Car Parking': '🚗',
  'Intercom': '📞', 'Fire Safety': '🔥', 'Rooftop Garden': '🌿', 'Co-working Space': '💻',
  'EV Charging': '⚡', 'Smart Home': '🏠', 'Wifi': '📡', 'Cafeteria': '☕',
  'Laundry': '👕', 'Concierge': '👔', 'BBQ Zone': '🔥', 'Private Pool': '🏊',
  'Home Theater': '🎬', 'Solar Panels': '☀️', 'Landscaped Garden': '🌸',
  'Modular Kitchen': '👨‍🍳', 'Servant Room': '🛏️', 'Generator': '⚡',
  'Private Terrace': '🌇', 'Garden': '🌳', 'Covered Parking': '🚗',
  'Play Area': '🎠', 'Badminton Court': '🏸', 'Private Elevator': '🛗',
  'Wine Cellar': '🍷', 'Visitor Parking': '🅿️',
};

export default function PropertyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, toggleSaveProperty } = useAuth();
  const { addToCompare } = useApp();
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState('overview');
  const [showBooking, setShowBooking] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookingDate, setBookingDate] = useState('');

  const property = PROPERTIES.find(p => p.id === id);

  if (!property) return (
    <Layout title="Property Not Found">
      <div style={{ textAlign: 'center', padding: '60px 20px' }}>
        <h2>Property not found</h2>
        <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/properties')}>Back to Properties</button>
      </div>
    </Layout>
  );

  const isSaved = user?.savedProperties?.includes(property.id);

  const formatPrice = (price) => {
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(0)} Lakh`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const TIME_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];

  const handleBook = () => {
    if (!selectedSlot || !bookingDate) { toast.error('Please select date and time'); return; }
    toast.success(`Visit booked for ${bookingDate} at ${selectedSlot}! Broker will confirm shortly.`);
    setShowBooking(false);
  };

  const scoreColor = property.livabilityScore >= 90 ? 'var(--clr-accent)' : property.livabilityScore >= 75 ? 'var(--clr-warning)' : 'var(--clr-danger)';

  return (
    <Layout title={property.title}>
      {/* Back */}
      <button className="btn btn-ghost btn-sm" style={{ marginBottom: 16, gap: 6 }} onClick={() => navigate(-1)}>
        <ArrowLeft size={16} /> Back to Properties
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-8)', alignItems: 'flex-start' }}>
        {/* LEFT */}
        <div>
          {/* Image gallery */}
          <div style={{ position: 'relative', borderRadius: 'var(--radius-xl)', overflow: 'hidden', marginBottom: 24, background: 'var(--clr-bg-3)' }}>
            <img
              src={property.images[activeImg]}
              alt={property.title}
              style={{ width: '100%', height: 420, objectFit: 'cover', display: 'block', transition: 'opacity 0.3s' }}
              onError={e => e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'}
            />

            {/* Image nav */}
            {property.images.length > 1 && (
              <>
                <button onClick={() => setActiveImg(i => (i - 1 + property.images.length) % property.images.length)}
                  style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(8px)' }}>
                  <ChevronLeft size={20} color="#fff" />
                </button>
                <button onClick={() => setActiveImg(i => (i + 1) % property.images.length)}
                  style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', backdropFilter: 'blur(8px)' }}>
                  <ChevronRight size={20} color="#fff" />
                </button>
              </>
            )}

            {/* Badges */}
            <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', gap: 8 }}>
              <span className={`badge badge-${property.listingType === 'rent' ? 'accent' : 'primary'}`} style={{ fontSize: '0.8rem', padding: '4px 12px' }}>{property.listingType === 'sale' ? 'For Sale' : 'For Rent'}</span>
              {property.verified && <span className="badge badge-accent" style={{ fontSize: '0.8rem', padding: '4px 12px' }}><Shield size={12} /> Verified</span>}
              {property.featured && <span className="badge badge-warning" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>⭐ Featured</span>}
            </div>

            {/* Thumbnails */}
            <div style={{ position: 'absolute', bottom: 16, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8 }}>
              {property.images.map((_, i) => (
                <button key={i} onClick={() => setActiveImg(i)} style={{ width: i === activeImg ? 24 : 8, height: 8, borderRadius: 'var(--radius-full)', background: i === activeImg ? '#fff' : 'rgba(255,255,255,0.5)', border: 'none', cursor: 'pointer', transition: 'all 0.3s' }} />
              ))}
            </div>
          </div>

          {/* Title & Key Info */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 12 }}>
              <div>
                <h1 style={{ fontSize: '1.8rem', marginBottom: 8, color: 'var(--clr-text)' }}>{property.title}</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>
                  <MapPin size={15} />
                  <span>{property.address}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button className="btn btn-ghost btn-icon" onClick={() => { toggleSaveProperty(property.id); toast.success(isSaved ? 'Removed from saved' : 'Saved!'); }} id="detail-save-btn">
                  <Heart size={18} fill={isSaved ? '#ef4444' : 'none'} color={isSaved ? '#ef4444' : 'var(--clr-text-muted)'} />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={() => { addToCompare(property); toast.success('Added to compare!'); }}>
                  <GitCompare size={18} />
                </button>
                <button className="btn btn-ghost btn-icon" onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Link copied!'); }}>
                  <Share2 size={18} />
                </button>
              </div>
            </div>

            {/* Price row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap', padding: '16px 0', borderTop: '1px solid var(--clr-border)', borderBottom: '1px solid var(--clr-border)' }}>
              <div>
                <div style={{ fontSize: '2rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: 'var(--clr-text)' }}>
                  {formatPrice(property.price)}
                  {property.listingType === 'rent' && <span style={{ fontSize: '1rem', color: 'var(--clr-text-muted)', fontWeight: 400 }}>/month</span>}
                </div>
                {property.pricePerSqft && <div style={{ fontSize: '0.82rem', color: 'var(--clr-text-subtle)' }}>₹{property.pricePerSqft.toLocaleString('en-IN')}/sqft</div>}
              </div>
              {property.emi && (
                <div style={{ padding: '10px 16px', background: 'rgba(59,130,246,0.1)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(59,130,246,0.2)' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)', marginBottom: 2 }}>EMI starts at</div>
                  <div style={{ fontWeight: 800, color: 'var(--clr-primary-light)', fontFamily: 'var(--font-display)' }}>₹{property.emi.toLocaleString('en-IN')}/mo</div>
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Star size={18} fill="var(--clr-warning)" color="var(--clr-warning)" />
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--clr-text)' }}>{property.rating}</span>
                <span style={{ color: 'var(--clr-text-subtle)', fontSize: '0.85rem' }}>(Rating)</span>
              </div>
              {/* Livability score ring */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 52, height: 52, position: 'relative', flexShrink: 0 }}>
                  <svg width="52" height="52" viewBox="0 0 52 52">
                    <circle cx="26" cy="26" r="20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
                    <circle cx="26" cy="26" r="20" fill="none" stroke={scoreColor} strokeWidth="5" strokeLinecap="round"
                      strokeDasharray={`${2 * Math.PI * 20 * property.livabilityScore / 100} ${2 * Math.PI * 20}`}
                      transform="rotate(-90 26 26)" style={{ transition: 'stroke-dasharray 1s ease' }} />
                  </svg>
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 800, color: scoreColor }}>{property.livabilityScore}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--clr-text)' }}>Livability</div>
                  <div style={{ fontSize: '0.72rem', color: scoreColor }}>
                    {property.livabilityScore >= 90 ? 'Excellent' : property.livabilityScore >= 75 ? 'Good' : 'Average'}
                  </div>
                </div>
              </div>
            </div>

            {/* Meta strip */}
            <div style={{ display: 'flex', gap: 'var(--space-8)', paddingTop: 16, flexWrap: 'wrap' }}>
              {[
                { icon: Bed, label: `${property.bedrooms} Bedrooms` },
                { icon: Bath, label: `${property.bathrooms} Bathrooms` },
                { icon: Square, label: `${property.area} sqft` },
                { icon: Car, label: `${property.parking} Parking` },
                { icon: Building2, label: `Floor ${property.floor}/${property.totalFloors}` },
                { icon: Clock, label: `${property.age === 0 ? 'New' : property.age + ' yr old'}` },
              ].map(({ icon: Icon, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', color: 'var(--clr-text-muted)' }}>
                  <Icon size={16} color="var(--clr-primary)" />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs" style={{ marginBottom: 24 }}>
            {['overview', 'amenities', 'map', 'nearby'].map(t => (
              <button key={t} className={`tab${activeTab === t ? ' active' : ''}`} onClick={() => setActiveTab(t)} style={{ textTransform: 'capitalize' }}>{t}</button>
            ))}
          </div>

          {/* Tab content */}
          {activeTab === 'overview' && (
            <div className="animate-fade-in">
              <h3 style={{ marginBottom: 12 }}>About this property</h3>
              <p style={{ lineHeight: 1.8, marginBottom: 20 }}>{property.description}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                {[
                  ['Possession', property.possession],
                  ['Furnished', property.furnished],
                  ['Property Type', property.type.charAt(0).toUpperCase() + property.type.slice(1)],
                  ['Age', property.age === 0 ? 'New Construction' : `${property.age} Years`],
                ].map(([k, v]) => (
                  <div key={k} style={{ padding: '14px 18px', background: 'var(--clr-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{k}</div>
                    <div style={{ fontWeight: 600, color: 'var(--clr-text)' }}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'amenities' && (
            <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              {property.amenities.map(a => (
                <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: 'var(--clr-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
                  <span style={{ fontSize: '1.2rem' }}>{AMENITY_ICONS[a] || '✅'}</span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--clr-text)' }}>{a}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'map' && (
            <div className="animate-fade-in">
              <div className="map-container" style={{ height: 380 }}>
                <MapContainer center={[property.lat, property.lng]} zoom={15} style={{ height: '100%', width: '100%' }} attributionControl={false}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={[property.lat, property.lng]}>
                    <Popup>
                      <div style={{ color: '#111', fontFamily: 'Inter, sans-serif', minWidth: 160 }}>
                        <strong>{property.title}</strong><br />
                        <span style={{ fontSize: '0.8rem' }}>{property.address}</span>
                      </div>
                    </Popup>
                  </Marker>
                  <Circle center={[property.lat, property.lng]} radius={500} pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.08 }} />
                </MapContainer>
              </div>
              <p style={{ marginTop: 10, fontSize: '0.8rem', color: 'var(--clr-text-subtle)' }}>📍 {property.address}</p>
            </div>
          )}

          {activeTab === 'nearby' && (
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                { icon: Train, label: 'Metro Stations', data: property.nearbyPlaces.metro, color: '#3b82f6' },
                { icon: Stethoscope, label: 'Hospitals', data: property.nearbyPlaces.hospital, color: '#ef4444' },
                { icon: GraduationCap, label: 'Schools', data: property.nearbyPlaces.schools, color: '#10b981' },
                { icon: Utensils, label: 'Restaurants', data: property.nearbyPlaces.restaurants, color: '#f59e0b' },
              ].map(({ icon: Icon, label, data, color }) => (
                <div key={label} style={{ background: 'var(--clr-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)', overflow: 'hidden' }}>
                  <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--clr-border)', background: 'rgba(255,255,255,0.02)' }}>
                    <Icon size={16} color={color} />
                    <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{label}</span>
                  </div>
                  {data.map(d => (
                    <div key={d} style={{ padding: '8px 16px', fontSize: '0.85rem', color: 'var(--clr-text-muted)', display: 'flex', alignItems: 'center', gap: 6, borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: color, flexShrink: 0 }} />
                      {d}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Contact card */}
        <div style={{ position: 'sticky', top: 90, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Broker card */}
          <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24 }}>
            <h4 style={{ marginBottom: 16 }}>Contact Broker</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '14px', background: 'var(--clr-surface)', borderRadius: 'var(--radius-lg)' }}>
              <div className="avatar avatar-lg" style={{ background: 'var(--grad-primary)' }}>{property.broker.avatar}</div>
              <div>
                <div style={{ fontWeight: 700, color: 'var(--clr-text)' }}>{property.broker.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>
                  <Star size={12} fill="var(--clr-warning)" color="var(--clr-warning)" />
                  {property.broker.rating} · {property.broker.reviews} reviews
                </div>
                {property.broker.verified && <span className="badge badge-accent" style={{ fontSize: '0.65rem', marginTop: 4 }}><Shield size={10} /> Verified</span>}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <a href={`tel:${property.broker.phone}`} className="btn btn-primary" id="call-broker-btn">
                <Phone size={16} /> Call Now
              </a>
              <button className="btn btn-ghost" onClick={() => navigate('/chat')} id="message-broker-btn">
                <MessageSquare size={16} /> Send Message
              </button>
              <button className="btn btn-accent" onClick={() => setShowBooking(true)} id="book-visit-btn">
                <Calendar size={16} /> Book a Visit
              </button>
            </div>
          </div>

          {/* Tags */}
          {property.tags.length > 0 && (
            <div style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 20 }}>
              <h4 style={{ marginBottom: 12, fontSize: '0.95rem' }}>Property Highlights</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {property.tags.map(t => <span key={t} className="badge badge-purple">{t}</span>)}
              </div>
            </div>
          )}

          {/* AI price prediction */}
          <div style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 'var(--radius-xl)', padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <Zap size={16} color="var(--clr-primary)" />
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>AI Price Analysis</span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--clr-text-muted)', lineHeight: 1.6 }}>
              Based on market trends, this property is priced <span style={{ color: 'var(--clr-accent)', fontWeight: 600 }}>fair value</span>. Expected appreciation: <span style={{ color: 'var(--clr-accent)', fontWeight: 600 }}>12-15%</span> over 3 years.
            </div>
          </div>
        </div>
      </div>

      {/* Booking modal */}
      {showBooking && (
        <div className="modal-overlay" onClick={() => setShowBooking(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book a Property Visit</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowBooking(false)}><span style={{ fontSize: 20, lineHeight: 1 }}>×</span></button>
            </div>
            <p style={{ marginBottom: 20, color: 'var(--clr-text-muted)' }}>{property.title}</p>
            <div style={{ marginBottom: 20 }}>
              <label className="label">Select Date</label>
              <input type="date" className="input" value={bookingDate} onChange={e => setBookingDate(e.target.value)} min={new Date().toISOString().split('T')[0]} />
            </div>
            <div style={{ marginBottom: 24 }}>
              <label className="label">Select Time Slot</label>
              <div className="booking-slots">
                {TIME_SLOTS.map(slot => (
                  <button key={slot} className={`slot-btn${selectedSlot === slot ? ' selected' : ''}`} onClick={() => setSelectedSlot(slot)}>{slot}</button>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowBooking(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={handleBook}>
                <Calendar size={16} /> Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
