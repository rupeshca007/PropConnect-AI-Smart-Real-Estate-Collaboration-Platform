import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, MapPin, Bed, Bath, Car, Square, Star, GitCompare, CheckCircle2, Share2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import toast from 'react-hot-toast';

export default function PropertyCard({ property, showCompare = true }) {
  const { user, toggleSaveProperty } = useAuth();
  const { addToCompare, compareList } = useApp();
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);

  const isSaved = user?.savedProperties?.includes(property.id);
  const isInCompare = compareList.some(p => p.id === property.id);

  const formatPrice = (price, type) => {
    if (type === 'rent') return property.priceLabel;
    if (price >= 10000000) return `₹${(price / 10000000).toFixed(1)} Cr`;
    if (price >= 100000) return `₹${(price / 100000).toFixed(0)} L`;
    return `₹${price.toLocaleString('en-IN')}`;
  };

  const handleSave = (e) => {
    e.stopPropagation();
    if (!user) { navigate('/login'); return; }
    toggleSaveProperty(property.id);
    toast.success(isSaved ? 'Removed from saved' : 'Saved to favourites!');
  };

  const handleCompare = (e) => {
    e.stopPropagation();
    if (isInCompare) { toast('Already in compare list'); return; }
    if (compareList.length >= 4) { toast.error('Max 4 properties in comparison'); return; }
    addToCompare(property);
    toast.success('Added to comparison!');
  };

  return (
    <div className="property-card" onClick={() => navigate(`/properties/${property.id}`)} id={`property-card-${property.id}`}>
      {/* Image */}
      <div className="property-card-image">
        <img
          src={imgError ? `https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800` : property.images[0]}
          alt={property.title}
          onError={() => setImgError(true)}
          loading="lazy"
        />
        {/* Overlay gradient */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%', background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)', pointerEvents: 'none' }} />

        {/* Badges */}
        <div className="property-card-badges">
          <span className={`badge badge-${property.listingType === 'rent' ? 'accent' : 'primary'}`}>
            {property.listingType === 'rent' ? 'Rent' : 'Sale'}
          </span>
          {property.featured && <span className="badge badge-warning">⭐ Featured</span>}
        </div>

        {/* Actions */}
        <div className="property-card-actions">
          <button
            className="btn btn-ghost btn-icon"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: 'none', width: 32, height: 32 }}
            onClick={handleSave}
            id={`save-btn-${property.id}`}
          >
            <Heart size={15} fill={isSaved ? '#ef4444' : 'none'} color={isSaved ? '#ef4444' : '#fff'} />
          </button>
          {showCompare && (
            <button
              className="btn btn-ghost btn-icon"
              style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)', border: 'none', width: 32, height: 32 }}
              onClick={handleCompare}
              id={`compare-btn-${property.id}`}
            >
              <GitCompare size={15} color={isInCompare ? '#3b82f6' : '#fff'} />
            </button>
          )}
        </div>

        {/* Score pill */}
        <div style={{ position: 'absolute', bottom: 10, right: 10, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', borderRadius: 'var(--radius-full)', padding: '3px 10px', display: 'flex', alignItems: 'center', gap: 5 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: property.livabilityScore >= 90 ? 'var(--clr-accent)' : property.livabilityScore >= 75 ? 'var(--clr-warning)' : 'var(--clr-danger)' }} />
          <span style={{ fontSize: '0.72rem', color: '#fff', fontWeight: 600 }}>{property.livabilityScore}% Livable</span>
        </div>
      </div>

      {/* Body */}
      <div className="property-card-body">
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <div className="property-price">
              {formatPrice(property.price, property.listingType)}
              {property.listingType === 'rent' && <span style={{ fontSize: '0.8rem', color: 'var(--clr-text-muted)' }}>/mo</span>}
            </div>
            {property.pricePerSqft && (
              <div style={{ fontSize: '0.75rem', color: 'var(--clr-text-subtle)' }}>₹{property.pricePerSqft.toLocaleString('en-IN')}/sqft</div>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
            <Star size={13} fill="var(--clr-warning)" color="var(--clr-warning)" />
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text)' }}>{property.rating}</span>
          </div>
        </div>

        <p className="property-title">{property.title}</p>

        <div className="property-location">
          <MapPin size={13} />
          <span>{property.locality}, {property.city}</span>
          {property.verified && <CheckCircle2 size={13} color="var(--clr-accent)" style={{ marginLeft: 4 }} />}
        </div>

        <div className="property-meta">
          <div className="property-meta-item">
            <Bed size={14} color="var(--clr-primary)" />
            <span>{property.bedrooms} BHK</span>
          </div>
          <div className="property-meta-item">
            <Bath size={14} color="var(--clr-primary)" />
            <span>{property.bathrooms}</span>
          </div>
          <div className="property-meta-item">
            <Square size={14} color="var(--clr-primary)" />
            <span>{property.area} sqft</span>
          </div>
          {property.parking > 0 && (
            <div className="property-meta-item">
              <Car size={14} color="var(--clr-primary)" />
              <span>{property.parking}</span>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="property-card-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div className="avatar avatar-sm" style={{ fontSize: '0.65rem' }}>{property.broker.avatar}</div>
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--clr-text)' }}>{property.broker.name}</div>
            <div style={{ fontSize: '0.7rem', color: 'var(--clr-text-subtle)' }}>{property.broker.reviews} reviews</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {property.tags.slice(0, 1).map(tag => (
            <span key={tag} className="badge badge-purple" style={{ fontSize: '0.68rem' }}>{tag}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
