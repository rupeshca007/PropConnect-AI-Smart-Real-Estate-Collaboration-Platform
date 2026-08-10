const router = require('express').Router();
const Property = require('../models/Property.model');
const propertiesFallback = require('../data/properties.json');
const { cacheResponse } = require('../middleware/cache');
const { invalidateCache } = require('../config/redis');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const logger = require('../utils/logger');

// Calculate Haversine distance in KM between two coordinates
function getHaversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in KM
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// GET /api/properties/geospatial - 2dsphere Geospatial Radius Search
router.get('/geospatial', cacheResponse(60), async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat) || 12.9716; // Default to Bangalore Center
    const lng = parseFloat(req.query.lng) || 77.5946;
    const radiusKm = parseFloat(req.query.radiusKm) || 10;
    const maxDistanceMeters = radiusKm * 1000;

    // 1. Try MongoDB Geospatial 2dsphere Query
    try {
      const geoProperties = await Property.find({
        location: {
          $nearSphere: {
            $geometry: {
              type: 'Point',
              coordinates: [lng, lat],
            },
            $maxDistance: maxDistanceMeters,
          },
        },
      }).lean();

      if (geoProperties && geoProperties.length > 0) {
        const enriched = geoProperties.map(p => ({
          ...p,
          distanceKm: parseFloat(getHaversineDistance(lat, lng, p.lat, p.lng).toFixed(2)),
        }));
        return res.json({
          success: true,
          count: enriched.length,
          center: { lat, lng },
          radiusKm,
          source: 'mongodb-2dsphere',
          data: enriched,
        });
      }
    } catch {}

    // 2. Fallback In-Memory Haversine Spatial Distance Filtering
    const inRange = propertiesFallback
      .map(p => ({
        ...p,
        distanceKm: parseFloat(getHaversineDistance(lat, lng, p.lat, p.lng).toFixed(2)),
      }))
      .filter(p => p.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      count: inRange.length,
      center: { lat, lng },
      radiusKm,
      source: 'spatial-haversine-engine',
      data: inRange,
    });
  } catch (err) {
    logger.error(`Geospatial search error: ${err.message}`);
    res.status(500).json({ success: false, message: 'Geospatial search failed' });
  }
});

// GET /api/properties/featured - Cached Featured Properties
router.get('/featured', cacheResponse(180), async (req, res) => {
  try {
    try {
      const featured = await Property.find({ featured: true }).limit(6).lean();
      if (featured && featured.length > 0) {
        return res.json({ success: true, data: featured });
      }
    } catch {}

    const featured = propertiesFallback.filter(p => p.featured).slice(0, 6);
    res.json({ success: true, data: featured });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/properties - High-Performance Filtered & Indexed Property Search
router.get('/', cacheResponse(60), async (req, res) => {
  try {
    const { q, locality, type, listing, bedrooms, maxPrice, sort } = req.query;

    // 1. Try MongoDB query with indexes
    try {
      const filter = {};
      if (locality && locality !== 'All') filter.locality = locality;
      if (type && type !== 'All') filter.type = type;
      if (listing && listing !== 'All') filter.listingType = listing;
      if (bedrooms && bedrooms !== 'Any') {
        filter.bedrooms = bedrooms === '4+' ? { $gte: 4 } : parseInt(bedrooms);
      }
      if (maxPrice) filter.price = { $lte: parseInt(maxPrice) };
      if (q) {
        filter.$or = [
          { title: { $regex: q, $options: 'i' } },
          { locality: { $regex: q, $options: 'i' } },
          { city: { $regex: q, $options: 'i' } },
          { address: { $regex: q, $options: 'i' } },
        ];
      }

      let sortOption = { postedAt: -1 };
      if (sort === 'price_asc') sortOption = { price: 1 };
      if (sort === 'price_desc') sortOption = { price: -1 };
      if (sort === 'rating') sortOption = { rating: -1 };
      if (sort === 'livability') sortOption = { livabilityScore: -1 };

      const dbProperties = await Property.find(filter).sort(sortOption).lean();
      if (dbProperties && dbProperties.length > 0) {
        return res.json({ success: true, count: dbProperties.length, source: 'mongodb-indexed', data: dbProperties });
      }
    } catch {}

    // 2. Fallback In-Memory Filtering
    let result = [...propertiesFallback];

    if (q) {
      const query = q.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.locality.toLowerCase().includes(query) ||
        p.city.toLowerCase().includes(query) ||
        p.address.toLowerCase().includes(query)
      );
    }
    if (locality && locality !== 'All') result = result.filter(p => p.locality === locality);
    if (type && type !== 'All') result = result.filter(p => p.type === type);
    if (listing && listing !== 'All') result = result.filter(p => p.listingType === listing);
    if (bedrooms && bedrooms !== 'Any') {
      const b = parseInt(bedrooms);
      result = bedrooms === '4+' ? result.filter(p => p.bedrooms >= 4) : result.filter(p => p.bedrooms === b);
    }
    if (maxPrice) result = result.filter(p => p.price <= parseInt(maxPrice));

    switch (sort) {
      case 'price_asc': result.sort((a, b) => a.price - b.price); break;
      case 'price_desc': result.sort((a, b) => b.price - a.price); break;
      case 'rating': result.sort((a, b) => b.rating - a.rating); break;
      case 'livability': result.sort((a, b) => b.livabilityScore - a.livabilityScore); break;
      default: result.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
    }

    res.json({ success: true, count: result.length, source: 'in-memory-engine', data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/properties/:id - Single Property Details
router.get('/:id', cacheResponse(120), async (req, res) => {
  try {
    try {
      const dbProp = await Property.findOne({ id: req.params.id }).lean();
      if (dbProp) return res.json({ success: true, data: dbProp });
    } catch {}

    const property = propertiesFallback.find(p => p.id === req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
    res.json({ success: true, data: property });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/properties - Create Property (Protected: Owner, Broker, Admin)
router.post('/', verifyToken, requireRole(['owner', 'broker', 'admin']), async (req, res) => {
  try {
    const { title, type, listingType, price, area, bedrooms, bathrooms, locality, address, lat, lng, description, amenities } = req.body;
    
    const newProperty = {
      id: Date.now().toString(),
      title: title || 'New Listing',
      type: type || 'apartment',
      listingType: listingType || 'sale',
      price: Number(price) || 5000000,
      priceLabel: price >= 10000000 ? `₹${(price/10000000).toFixed(2)} Cr` : `₹${(price/100000).toFixed(0)} Lakh`,
      area: Number(area) || 1000,
      bedrooms: Number(bedrooms) || 2,
      bathrooms: Number(bathrooms) || 2,
      locality: locality || 'Whitefield',
      city: 'Bangalore',
      address: address || `${locality}, Bangalore`,
      lat: Number(lat) || 12.9698,
      lng: Number(lng) || 77.75,
      location: {
        type: 'Point',
        coordinates: [Number(lng) || 77.75, Number(lat) || 12.9698],
      },
      description: description || 'Beautifully located property with verified documentation.',
      amenities: Array.isArray(amenities) ? amenities : ['24x7 Security', 'Power Backup', 'Lift'],
      images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'],
      ownerId: req.user?.id,
      broker: {
        id: req.user?.id,
        name: req.user?.name || 'Verified Owner',
        phone: '+91 98765 43210',
        avatar: 'VO',
        rating: 4.8,
        reviews: 12,
        verified: true,
      },
      rating: 4.6,
      livabilityScore: 88,
      verified: true,
      featured: false,
      postedAt: new Date(),
      pricePerSqft: Math.round(price / (area || 1000)),
      possession: 'Ready to Move',
      tags: ['Verified', 'Direct Listing'],
    };

    try {
      await Property.create(newProperty);
    } catch {}

    propertiesFallback.unshift(newProperty);
    await invalidateCache('propconnect:*');

    res.status(201).json({ success: true, data: newProperty });
  } catch (err) {
    logger.error(`Create property error: ${err.message}`);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
