import { useState } from 'react';
import { Calendar, Clock, MapPin, CheckCircle2, X, Plus, ChevronRight } from 'lucide-react';
import Layout from '../components/Layout';
import { PROPERTIES } from '../utils/mockData';
import toast from 'react-hot-toast';

const MY_BOOKINGS = [
  {
    id: 'bk1', propertyId: '1', date: '2026-07-05', time: '10:00 AM',
    status: 'confirmed', broker: 'Rajesh Kumar', brokerAvatar: 'RK',
    notes: 'Bring ID proof. Gate 2 entry. Parking available.',
  },
  {
    id: 'bk2', propertyId: '2', date: '2026-07-08', time: '3:00 PM',
    status: 'pending', broker: 'Priya Sharma', brokerAvatar: 'PS',
    notes: 'Virtual tour available if needed.',
  },
  {
    id: 'bk3', propertyId: '5', date: '2026-06-28', time: '11:00 AM',
    status: 'completed', broker: 'Priya Sharma', brokerAvatar: 'PS',
    notes: '',
  },
];

const TIME_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];
const BOOKED_SLOTS = ['11:00 AM', '2:00 PM'];

const STATUS_STYLES = {
  confirmed: { bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', color: 'var(--clr-accent)', label: '✅ Confirmed' },
  pending: { bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', color: 'var(--clr-warning)', label: '⏳ Pending' },
  completed: { bg: 'rgba(148,163,184,0.1)', border: 'rgba(148,163,184,0.2)', color: 'var(--clr-text-subtle)', label: '✔️ Completed' },
  cancelled: { bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', color: 'var(--clr-danger)', label: '❌ Cancelled' },
};

export default function Bookings() {
  const [bookings, setBookings] = useState(MY_BOOKINGS);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [showNew, setShowNew] = useState(false);
  const [newBooking, setNewBooking] = useState({ propertyId: '', date: '', slot: '' });

  const upcoming = bookings.filter(b => b.status === 'confirmed' || b.status === 'pending');
  const past = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  const cancelBooking = (id) => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: 'cancelled' } : b));
    toast.success('Booking cancelled');
  };

  const createBooking = () => {
    if (!newBooking.propertyId || !newBooking.date || !newBooking.slot) {
      toast.error('Please fill all fields');
      return;
    }
    const property = PROPERTIES.find(p => p.id === newBooking.propertyId);
    setBookings(prev => [...prev, {
      id: Date.now().toString(),
      propertyId: newBooking.propertyId,
      date: newBooking.date,
      time: newBooking.slot,
      status: 'pending',
      broker: property?.broker.name || 'Broker',
      brokerAvatar: property?.broker.avatar || 'BR',
      notes: 'Booking submitted. Broker will confirm within 2 hours.',
    }]);
    setShowNew(false);
    setNewBooking({ propertyId: '', date: '', slot: '' });
    toast.success('Visit booking submitted! Broker will confirm shortly.');
  };

  const displayList = activeTab === 'upcoming' ? upcoming : past;

  return (
    <Layout title="Bookings">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <div>
          <h2 style={{ color: 'var(--clr-text)', marginBottom: 4 }}>Property Visit Bookings</h2>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>Manage your scheduled property visits</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowNew(true)} id="new-booking-btn">
          <Plus size={16} /> New Booking
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 'var(--space-6)', width: 'fit-content' }}>
        {[['upcoming', `Upcoming (${upcoming.length})`], ['past', `Past (${past.length})`]].map(([val, label]) => (
          <button key={val} className={`tab${activeTab === val ? ' active' : ''}`} onClick={() => setActiveTab(val)}>{label}</button>
        ))}
      </div>

      {/* Booking cards */}
      {displayList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📅</div>
          <h3 style={{ color: 'var(--clr-text)', marginBottom: 8 }}>No {activeTab} bookings</h3>
          <p style={{ color: 'var(--clr-text-muted)', marginBottom: 20 }}>
            {activeTab === 'upcoming' ? 'Book a property visit to get started' : 'Completed visits will appear here'}
          </p>
          {activeTab === 'upcoming' && <button className="btn btn-primary" onClick={() => setShowNew(true)}>Book a Visit</button>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {displayList.map(b => {
            const property = PROPERTIES.find(p => p.id === b.propertyId);
            const status = STATUS_STYLES[b.status];
            return (
              <div key={b.id} style={{ background: 'var(--clr-bg-2)', border: '1px solid var(--clr-border)', borderRadius: 'var(--radius-xl)', padding: 24, display: 'grid', gridTemplateColumns: '1fr auto', gap: 20, alignItems: 'start' }}>
                <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
                  {property && (
                    <img src={property.images[0]} alt={property.title} style={{ width: 100, height: 72, objectFit: 'cover', borderRadius: 'var(--radius-md)', flexShrink: 0 }} onError={e => e.target.style.display = 'none'} />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <h4 style={{ color: 'var(--clr-text)', fontSize: '1rem' }}>{property?.title || 'Property Visit'}</h4>
                      <span style={{ padding: '3px 10px', borderRadius: 'var(--radius-full)', fontSize: '0.72rem', fontWeight: 700, background: status.bg, border: `1px solid ${status.border}`, color: status.color }}>
                        {status.label}
                      </span>
                    </div>

                    {property && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', color: 'var(--clr-text-muted)', marginBottom: 12 }}>
                        <MapPin size={13} /> {property.address}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
                        <Calendar size={15} color="var(--clr-primary)" />
                        <span style={{ fontWeight: 600, color: 'var(--clr-text)' }}>{new Date(b.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
                        <Clock size={15} color="var(--clr-primary)" />
                        <span style={{ fontWeight: 600, color: 'var(--clr-text)' }}>{b.time}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem' }}>
                        <div className="avatar avatar-sm">{b.brokerAvatar}</div>
                        <span style={{ color: 'var(--clr-text-muted)' }}>{b.broker}</span>
                      </div>
                    </div>

                    {b.notes && (
                      <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', fontSize: '0.8rem', color: 'var(--clr-text-muted)', borderLeft: '3px solid var(--clr-primary)' }}>
                        📝 {b.notes}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end', flexShrink: 0 }}>
                  {b.status === 'confirmed' && (
                    <>
                      <button className="btn btn-primary btn-sm">Get Directions</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => cancelBooking(b.id)} style={{ color: 'var(--clr-danger)', fontSize: '0.8rem' }}>Cancel</button>
                    </>
                  )}
                  {b.status === 'pending' && (
                    <button className="btn btn-ghost btn-sm" onClick={() => cancelBooking(b.id)} style={{ color: 'var(--clr-danger)', fontSize: '0.8rem' }}>Cancel</button>
                  )}
                  {b.status === 'completed' && (
                    <button className="btn btn-ghost btn-sm">Leave Review</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New booking modal */}
      {showNew && (
        <div className="modal-overlay" onClick={() => setShowNew(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Book a Property Visit</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowNew(false)}><X size={18} /></button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div>
                <label className="label">Select Property</label>
                <select className="select" value={newBooking.propertyId} onChange={e => setNewBooking(b => ({ ...b, propertyId: e.target.value }))}>
                  <option value="">Choose a property...</option>
                  {PROPERTIES.map(p => <option key={p.id} value={p.id}>{p.title} – {p.locality}</option>)}
                </select>
              </div>

              <div>
                <label className="label">Visit Date</label>
                <input type="date" className="input" value={newBooking.date} onChange={e => setNewBooking(b => ({ ...b, date: e.target.value }))} min={new Date().toISOString().split('T')[0]} />
              </div>

              <div>
                <label className="label">Time Slot</label>
                <div className="booking-slots">
                  {TIME_SLOTS.map(slot => {
                    const booked = BOOKED_SLOTS.includes(slot);
                    return (
                      <button key={slot} disabled={booked} className={`slot-btn${newBooking.slot === slot ? ' selected' : ''}`} onClick={() => setNewBooking(b => ({ ...b, slot }))} title={booked ? 'Slot unavailable' : ''}>
                        {booked ? <s style={{ opacity: 0.5 }}>{slot}</s> : slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowNew(false)}>Cancel</button>
                <button className="btn btn-primary" style={{ flex: 2 }} onClick={createBooking}><Calendar size={16} /> Confirm Booking</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
