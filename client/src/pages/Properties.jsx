import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, Grid, List, MapPin, X, ChevronDown } from 'lucide-react';
import Layout from '../components/Layout';
import PropertyCard from '../components/PropertyCard';
import { PROPERTIES } from '../utils/mockData';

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
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [filters, setFilters] = useState({
    locality: 'All', type: 'All', listing: 'All',
    bedrooms: 'Any', maxPrice: 50000000, furnished: 'All',
  });
  const [sort, setSort] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(true);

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
      {/* Search + controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative', minWidth: 240 }}>
          <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--clr-text-subtle)' }} />
          <input className="input" style={{ paddingLeft: 40 }} placeholder="Search by location, type, amenity..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <button className="btn btn-ghost" onClick={() => setShowFilters(!showFilters)} style={{ position: 'relative' }}>
          <SlidersHorizontal size={16} /> Filters
          {activeFilterCount > 0 && <span style={{ position: 'absolute', top: -6, right: -6, background: 'var(--clr-primary)', color: '#fff', width: 18, height: 18, borderRadius: '50%', fontSize: '0.7rem', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{activeFilterCount}</span>}
        </button>

        <select className="select" style={{ width: 'auto', minWidth: 180 }} value={sort} onChange={e => setSort(e.target.value)}>
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>

        <div style={{ display: 'flex', gap: 4, background: 'var(--clr-surface)', padding: 3, borderRadius: 'var(--radius-md)', border: '1px solid var(--clr-border)' }}>
          <button className={`btn btn-icon ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: 7 }} onClick={() => setViewMode('grid')}><Grid size={16} /></button>
          <button className={`btn btn-icon ${viewMode === 'list' ? 'btn-primary' : 'btn-ghost'}`} style={{ padding: 7 }} onClick={() => setViewMode('list')}><List size={16} /></button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'flex-start' }}>
        {/* Filter sidebar */}
        {showFilters && (
          <div className="filter-sidebar" style={{ flexShrink: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h4 style={{ color: 'var(--clr-text)' }}>Filters</h4>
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
              <div className="filter-label">Property Type</div>
              <div className="filter-chips">
                {TYPES.map(t => (
                  <button key={t} className={`filter-chip${filters.type === t ? ' selected' : ''}`} onClick={() => setFilter('type', t)} style={{ textTransform: 'capitalize' }}>{t}</button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div className="filter-label">Bedrooms</div>
              <div className="filter-chips">
                {BEDROOMS.map(b => (
                  <button key={b} className={`filter-chip${filters.bedrooms === b ? ' selected' : ''}`} onClick={() => setFilter('bedrooms', b)}>
                    {b === 'Any' ? 'Any' : b === '4+' ? '4+ BHK' : `${b} BHK`}
                  </button>
                ))}
              </div>
            </div>

            <div className="filter-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="filter-label">Max Price</div>
                <span style={{ fontSize: '0.82rem', color: 'var(--clr-primary-light)', fontWeight: 600 }}>
                  {filters.maxPrice >= 50000000 ? 'No limit' : filters.maxPrice >= 10000000 ? `₹${(filters.maxPrice / 10000000).toFixed(1)} Cr` : `₹${(filters.maxPrice / 100000).toFixed(0)}L`}
                </span>
              </div>
              <input type="range" className="range-slider" min={1000000} max={50000000} step={500000} value={filters.maxPrice} onChange={e => setFilter('maxPrice', parseInt(e.target.value))} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--clr-text-subtle)', marginTop: 4 }}>
                <span>₹10L</span><span>₹5 Cr+</span>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-5)' }}>
            <p style={{ color: 'var(--clr-text-muted)', fontSize: '0.875rem' }}>
              <span style={{ color: 'var(--clr-text)', fontWeight: 700, fontSize: '1rem' }}>{filtered.length}</span> properties found
              {search && <> for "<span style={{ color: 'var(--clr-primary)' }}>{search}</span>"</>}
            </p>
          </div>

          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>🏠</div>
              <h3 style={{ color: 'var(--clr-text)', marginBottom: 8 }}>No properties found</h3>
              <p style={{ color: 'var(--clr-text-muted)', marginBottom: 20 }}>Try adjusting your filters or search query</p>
              <button className="btn btn-primary" onClick={clearFilters}>Clear All Filters</button>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'property-grid' : ''} style={viewMode === 'list' ? { display: 'flex', flexDirection: 'column', gap: 16 } : {}}>
              {filtered.map(p => <PropertyCard key={p.id} property={p} />)}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
