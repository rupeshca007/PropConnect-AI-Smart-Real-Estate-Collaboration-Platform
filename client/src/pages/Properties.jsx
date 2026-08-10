import { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, Grid, List, MapPin, X, Map, Compass, Navigation, ArrowRight, Bed, Bath, Square } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import Layout from '../components/Layout';
import PropertyCard from '../components/PropertyCard';
import { PROPERTIES } from '../utils/mockData';

// Fix Leaflet marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const LOCALITIES = ['All', 'Whitefield', 'Koramangala', 'HSR Layout', 'Indiranagar', 'Electronic City', 'Sarjapur Road', 'MG Road', 'Bannerghatta Road'];
const TYPES = ['All', 'apartment', 'villa', 'house', 'penthouse'];
const LISTING = ['All', 'sale', 'rent'];
const BEDROOMS = ['Any', '1', '2', '3', '4+'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'livability', label: 'Best Livability' },
];

export default function Properties() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    locality: 'All', type: 'All', listing: 'All',
    bedrooms: 'Any', maxPrice: 50000000, furnished: 'All',
  });
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list' | 'map'
  const [showFilters, setShowFilters] = useState(true);
  const [geoRadius, setGeoRadius] = useState(15); // in KM
  const [mapCenter, setMapCenter] = useState([12.9716, 77.5946]); // Bangalore Center

  const setFilter = (key, value) => setFilters(f => ({ ...f, [key]: value }));

  const filtered = useMemo(() => {
    let props = [...PROPERTIES];

    if (search) {
      const q = search.toLowerCase();
      props = props.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.locality.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.address.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q)) ||
        p.amenities.some(a => a.toLowerCase().includes(q))
      );
    }
    if (filters.locality !== 'All') props = props.filter(p => p.locality === filters.locality);
    if (filters.type !== 'All') props = props.filter(p => p.type === filters.type);
    if (filters.listing !== 'All') props = props.filter(p => p.listingType === filters.listing);
    if (filters.bedrooms !== 'Any') {
      const b = parseInt(filters.bedrooms);
      props = filters.bedrooms === '4+' ? props.filter(p => p.bedrooms >= 4) : props.filter(p => p.bedrooms === b);
    }
    props = props.filter(p => p.price <= filters.maxPrice);

    switch (sort) {
      case 'price_asc': props.sort((a, b) => a.price - b.price); break;
      case 'price_desc': props.sort((a, b) => b.price - a.price); break;
      case 'rating': props.sort((a, b) => b.rating - a.rating); break;
      case 'livability': props.sort((a, b) => b.livabilityScore - a.livabilityScore); break;
      default: props.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
    }
    return props;
  }, [search, filters, sort]);

  const clearFilters = () => {
    setSearch('');
    setFilters({ locality: 'All', type: 'All', listing: 'All', bedrooms: 'Any', maxPrice: 50000000, furnished: 'All' });
  };

  const activeFilterCount = [
    filters.locality !== 'All', filters.type !== 'All', filters.listing !== 'All',
    filters.bedrooms !== 'Any', filters.maxPrice < 50000000,
  ].filter(Boolean).length;

  return (
    <Layout title="Properties">
      {/* Search + Controls Bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative', minWidth: 240 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
          <input className="input" style={{ paddingLeft: 40 }} placeholder="Search by locality, amenities, title..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <button className="btn btn-ghost" onClick={() => setShowFilters(!showFilters)} style={{ position: 'relative' }}>
          <SlidersHorizontal size={16} /> Filters
          {activeFilterCount > 0 && <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--clr-primary)', color: '#fff', width: 18, height: 18, borderRadius: '50%', fontSize: '0.7rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{activeFilterCount}</span>}
        </button>

        <select className="select" style={{ width: 'auto', minWidth: 180 }} value={sort} onChange={e => setSort(e.target.value)}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        {/* 3-Way Mode Toggle: Grid / List / Map Discovery */}
        <div style={{ display: 'flex', gap: 4, background: 'var(--clr-surface)', padding: 3, borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
          <button className={`btn btn-icon ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '7px 10px', gap: 4 }} onClick={() => setViewMode('grid')} title="Grid View">
            <Grid size={16} />
          </button>
          <button className={`btn btn-icon ${viewMode === 'list' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '7px 10px', gap: 4 }} onClick={() => setViewMode('list')} title="List View">
            <List size={16} />
          </button>
          <button className={`btn btn-icon ${viewMode === 'map' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: '7px 12px', gap: 6, fontSize: '0.82rem', fontWeight: 600 }} onClick={() => setViewMode('map')} title="Interactive Map Discovery">
            <Map size={16} /> Map View
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'flex-start' }}>
        {/* Filter sidebar */}
        {showFilters && (
          <div className="filter-sidebar" style={{ flexShrink: 0, width: 270 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ color: 'var(--clr-text)', margin: 0 }}>Filters</h4>
              {activeFilterCount > 0 && (
                <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ fontSize: '0.78rem', color: 'var(--clr-danger)', gap: 4 }}>
                  <X size={13} /> Clear All
                </button>
              )}
            </div>

            <div className="filter-group">
              <div className="filter-label">Listing Type</div>
              <div className="filter-chips">
                {LISTING.map(l => (
                  <button key={l} className={`filter-chip${filters.listing === l ? ' selected' : ''}`} onClick={() => setFilter('listing', l)}>
                    {l === 'All' ? 'All' : l === 'sale' ? 'For Sale' : 'For Rent'}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-label">Locality</div>
              <div className="filter-chips">
                {LOCALITIES.map(l => (
                  <button key={l} className={`filter-chip${filters.locality === l ? ' selected' : ''}`} onClick={() => setFilter('locality', l)}>{l}</button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-label">Bedrooms</div>
              <div className="filter-chips">
                {BEDROOMS.map(b => (
                  <button key={b} className={`filter-chip${filters.bedrooms === b ? ' selected' : ''}`} onClick={() => setFilter('bedrooms', b)}>
                    {b === 'Any' ? 'Any' : `${b} BHK`}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-label">Property Type</div>
              <div className="filter-chips">
                {TYPES.map(t => (
                  <button key={t} className={`filter-chip${filters.type === t ? ' selected' : ''}`} onClick={() => setFilter('type', t)}>
                    {t.charAt(0).toUpperCase() + t.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Geospatial radius slider when in map mode */}
            {viewMode === 'map' && (
              <div className="filter-group" style={{ background: 'rgba(59,130,246,0.08)', padding: 12, borderRadius: 'var(--radius-md)', border: '1px solid rgba(59,130,246,0.2)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.82rem', fontWeight: 600 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--clr-primary-light)' }}>
                    <Compass size={14} /> Geospatial Radius
                  </span>
                  <span style={{ color: 'var(--clr-accent)' }}>{geoRadius} km</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  value={geoRadius}
                  onChange={e => setGeoRadius(Number(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--clr-primary)' }}
                />
              </div>
            )}
          </div>
        )}

        {/* Content Area */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Header count */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: '0.88rem', color: 'var(--clr-text-muted)' }}>
              Showing <strong style={{ color: 'var(--clr-text)' }}>{filtered.length}</strong> properties in Bangalore
            </span>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', background: 'var(--clr-bg-2)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--clr-border)' }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>
              <h3 style={{ marginBottom: 8 }}>No matching properties found</h3>
              <p style={{ color: 'var(--clr-text-muted)', marginBottom: 20 }}>Try adjusting your filters or search keywords.</p>
              <button className="btn btn-primary" onClick={clearFilters}>Reset Filters</button>
            </div>
          ) : viewMode === 'map' ? (
            /* INTERACTIVE MAP DISCOVERY VIEW */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ height: 480, borderRadius: 'var(--radius-xl)', overflow: 'hidden', border: '1px solid var(--clr-border)', position: 'relative', boxShadow: 'var(--shadow-lg)' }}>
                <MapContainer center={mapCenter} zoom={12} style={{ height: '100%', width: '100%' }} attributionControl={false}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  
                  {/* Geospatial search radius circle */}
                  <Circle
                    center={mapCenter}
                    radius={geoRadius * 1000}
                    pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.08, weight: 2 }}
                  />

                  {filtered.map(p => (
                    <Marker key={p.id} position={[p.lat, p.lng]}>
                      <Popup>
                        <div style={{ minWidth: 200, fontFamily: 'Inter, sans-serif' }}>
                          <img src={p.images[0]} alt="" style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 6, marginBottom: 8 }} />
                          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0f172a', marginBottom: 4 }}>{p.title}</div>
                          <div style={{ color: '#2563eb', fontWeight: 800, fontSize: '0.95rem', marginBottom: 6 }}>{p.priceLabel}</div>
                          <div style={{ display: 'flex', gap: 8, fontSize: '0.75rem', color: '#64748b', marginBottom: 8 }}>
                            <span>{p.bedrooms} BHK</span> • <span>{p.area} sqft</span> • <span>{p.locality}</span>
                          </div>
                          <button
                            onClick={() => navigate(`/properties/${p.id}`)}
                            style={{ width: '100%', padding: '6px 0', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600, fontSize: '0.8rem' }}
                          >
                            View Details →
                          </button>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>

                <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 999, background: 'rgba(15,23,42,0.85)', backdropFilter: 'blur(8px)', padding: '6px 12px', borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)', fontSize: '0.75rem', color: '#fff', display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Navigation size={13} color="var(--clr-accent)" /> Click pins to view property summaries
                </div>
              </div>

              {/* Grid of properties under the map */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
                {filtered.map(p => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
            </div>
          ) : viewMode === 'grid' ? (
            /* GRID VIEW */
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 'var(--space-5)' }}>
              {filtered.map(p => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            /* LIST VIEW */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {filtered.map(p => (
                <PropertyCard key={p.id} property={p} list />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
