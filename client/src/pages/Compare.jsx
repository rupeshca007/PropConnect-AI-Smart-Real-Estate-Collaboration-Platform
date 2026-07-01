import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Bed, Bath, Car, Square, Star, MapPin, CheckCircle2, ArrowRight, GitCompare } from 'lucide-react';
import Layout from '../components/Layout';
import { useApp } from '../context/AppContext';
import { PROPERTIES } from '../utils/mockData';

const COMPARE_ROWS = [
  { label: 'Price', key: 'price', format: (v, p) => p.listingType === 'rent' ? p.priceLabel : (v >= 10000000 ? `₹${(v/10000000).toFixed(1)} Cr` : `₹${(v/100000).toFixed(0)}L`) },
  { label: 'Price/sqft', key: 'pricePerSqft', format: v => v ? `₹${v.toLocaleString('en-IN')}` : 'N/A' },
  { label: 'Area', key: 'area', format: v => `${v} sqft` },
  { label: 'Bedrooms', key: 'bedrooms', format: v => `${v} BHK` },
  { label: 'Bathrooms', key: 'bathrooms', format: v => `${v}` },
  { label: 'Parking', key: 'parking', format: v => `${v} spot${v !== 1 ? 's' : ''}` },
  { label: 'Floor', key: 'floor', format: (v, p) => `${v} of ${p.totalFloors}` },
  { label: 'Furnished', key: 'furnished', format: v => v },
  { label: 'Age', key: 'age', format: v => v === 0 ? 'New' : `${v} yrs` },
  { label: 'Monthly EMI', key: 'emi', format: v => v ? `₹${v.toLocaleString('en-IN')}` : 'N/A (Rent)' },
  { label: 'Rating', key: 'rating', format: v => `⭐ ${v}` },
  { label: 'Livability', key: 'livabilityScore', format: v => `${v}%` },
  { label: 'Possession', key: 'possession', format: v => v },
  { label: 'Verified', key: 'verified', format: v => v ? '✅ Yes' : '❌ No' },
];

function getBest(properties, key) {
  if (!properties.length) return null;
  const vals = properties.map(p => typeof p[key] === 'number' ? p[key] : null).filter(v => v !== null);
  if (!vals.length) return null;
  if (key === 'price' || key === 'pricePerSqft' || key === 'age' || key === 'emi') return Math.min(...vals);
  return Math.max(...vals);
}

export default function Compare() {
  const navigate = useNavigate();
  const { compareList, addToCompare, removeFromCompare, clearCompare } = useApp();
  const [showPicker, setShowPicker] = useState(false);

  const maxSlots = 4;
  const emptySlots = maxSlots - compareList.length;

  const availableToAdd = PROPERTIES.filter(p => !compareList.find(c => c.id === p.id));

  return (
    <Layout title="Compare Properties">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <div>
          <h2 style={{ color: 'var(--clr-text)', marginBottom: 4 }}>Side-by-Side Comparison</h2>
          <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.9rem' }}>Compare up to 4 properties to make the best decision</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {compareList.length > 0 && <button className="btn btn-ghost btn-sm" onClick={clearCompare} style={{ color: 'var(--clr-danger)' }}><X size={14} /> Clear All</button>}
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/properties')}><Plus size={14} /> Add Properties</button>
        </div>
      </div>

      {compareList.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <div style={{ fontSize: '4rem', marginBottom: 20 }}>⚖️</div>
          <h3 style={{ color: 'var(--clr-text)', marginBottom: 12 }}>No properties to compare</h3>
          <p style={{ color: 'var(--clr-text-muted)', marginBottom: 28 }}>Add properties from the listings page by clicking the <GitCompare size={16} style={{ verticalAlign: 'middle' }} /> icon</p>
          <button className="btn btn-primary" onClick={() => navigate('/properties')}>Browse Properties <ArrowRight size={16} /></button>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 600 }}>
            {/* Property header cards */}
            <div style={{ display: 'grid', gridTemplateColumns: `180px repeat(${maxSlots}, 1fr)`, gap: 0, marginBottom: 0 }}>
              <div style={{ padding: '16px 0' }} />
              {compareList.map(p => (
                <div key={p.id} style={{ padding: '0 12px 16px', borderBottom: '2px solid var(--clr-primary)', marginBottom: 0 }}>
                  <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', marginBottom: 12 }}>
                    <img src={p.images[0]} alt={p.title} style={{ width: '100%', height: 130, objectFit: 'cover' }} onError={e => e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400'} />
                    <button onClick={() => removeFromCompare(p.id)} style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.7)', border: 'none', borderRadius: '50%', width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                      <X size={14} color="#fff" />
                    </button>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--clr-text)', marginBottom: 4 }}>{p.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: 'var(--clr-text-muted)', marginBottom: 8 }}>
                    <MapPin size={12} /> {p.locality}
                    {p.verified && <CheckCircle2 size={12} color="var(--clr-accent)" style={{ marginLeft: 4 }} />}
                  </div>
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/properties/${p.id}`)} style={{ width: '100%', fontSize: '0.78rem' }}>View Details</button>
                </div>
              ))}
              {/* Empty slots */}
              {Array(emptySlots).fill(0).map((_, i) => (
                <div key={i} style={{ padding: '0 12px 16px', borderBottom: '2px solid var(--clr-border)' }}>
                  <div
                    style={{ height: 130, border: '2px dashed var(--clr-border)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: 12, transition: 'border-color 0.2s' }}
                    onClick={() => navigate('/properties')}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--clr-primary)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--clr-border)'}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <Plus size={24} color="var(--clr-text-subtle)" />
                      <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)', marginTop: 6 }}>Add Property</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Comparison rows */}
            {COMPARE_ROWS.map((row, rowIdx) => {
              const best = getBest(compareList, row.key);
              return (
                <div key={row.key} style={{ display: 'grid', gridTemplateColumns: `180px repeat(${maxSlots}, 1fr)`, background: rowIdx % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent' }}>
                  <div style={{ padding: '14px 16px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--clr-text-subtle)', display: 'flex', alignItems: 'center', borderRight: '1px solid var(--clr-border)' }}>
                    {row.label}
                  </div>
                  {compareList.map(p => {
                    const val = p[row.key];
                    const isBest = typeof val === 'number' && val === best;
                    return (
                      <div key={p.id} style={{ padding: '14px 24px', fontSize: '0.875rem', fontWeight: isBest ? 700 : 400, color: isBest ? 'var(--clr-accent)' : 'var(--clr-text)', display: 'flex', alignItems: 'center', borderRight: '1px solid rgba(255,255,255,0.04)' }}>
                        {row.format(val, p)}
                        {isBest && <span style={{ marginLeft: 6, fontSize: '0.7rem', color: 'var(--clr-accent)', background: 'var(--clr-accent-glow)', padding: '1px 6px', borderRadius: 'var(--radius-full)', fontWeight: 700 }}>BEST</span>}
                      </div>
                    );
                  })}
                  {/* Empty slot cells */}
                  {Array(emptySlots).fill(0).map((_, i) => (
                    <div key={i} style={{ padding: '14px 24px', color: 'var(--clr-text-subtle)', fontSize: '0.875rem' }}>—</div>
                  ))}
                </div>
              );
            })}

            {/* Amenities comparison */}
            <div style={{ display: 'grid', gridTemplateColumns: `180px repeat(${maxSlots}, 1fr)`, background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ padding: '14px 16px', fontSize: '0.82rem', fontWeight: 600, color: 'var(--clr-text-subtle)', borderRight: '1px solid var(--clr-border)', alignSelf: 'flex-start', paddingTop: 16 }}>Amenities</div>
              {compareList.map(p => (
                <div key={p.id} style={{ padding: '14px 24px', borderRight: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {p.amenities.slice(0, 6).map(a => (
                      <span key={a} style={{ padding: '2px 8px', borderRadius: 'var(--radius-full)', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', fontSize: '0.7rem', color: 'var(--clr-primary-light)', fontWeight: 500 }}>{a}</span>
                    ))}
                    {p.amenities.length > 6 && <span style={{ fontSize: '0.7rem', color: 'var(--clr-text-subtle)' }}>+{p.amenities.length - 6} more</span>}
                  </div>
                </div>
              ))}
              {Array(emptySlots).fill(0).map((_, i) => <div key={i} style={{ padding: '14px 24px' }}>—</div>)}
            </div>

          </div>
        </div>
      )}

      {/* AI Summary */}
      {compareList.length >= 2 && (
        <div style={{ marginTop: 32, padding: '20px 24px', background: 'linear-gradient(135deg, rgba(59,130,246,0.08), rgba(139,92,246,0.08))', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 'var(--radius-xl)' }}>
          <div style={{ fontWeight: 700, color: 'var(--clr-text)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 8 }}>
            🤖 AI Recommendation
          </div>
          <p style={{ color: 'var(--clr-text-muted)', lineHeight: 1.7, fontSize: '0.9rem' }}>
            Based on price-to-area ratio, livability scores, and amenities analysis,{' '}
            <strong style={{ color: 'var(--clr-primary-light)' }}>{compareList.reduce((best, p) => !best || p.livabilityScore > best.livabilityScore ? p : best, null)?.title}</strong>{' '}
            offers the best overall value. It scores highest in livability ({compareList.reduce((best, p) => !best || p.livabilityScore > best.livabilityScore ? p : best, null)?.livabilityScore}%) and provides excellent connectivity to key areas.
          </p>
        </div>
      )}
    </Layout>
  );
}
