const router = require('express').Router();

// Mock property data
const properties = require('../data/properties.json');

// GET all properties with filtering
router.get('/', (req, res) => {
  const { q, locality, type, listing, bedrooms, maxPrice, sort } = req.query;
  let result = [...properties];

  if (q) {
    const query = q.toLowerCase();
    result = result.filter(p =>
      p.title.toLowerCase().includes(query) ||
      p.locality.toLowerCase().includes(query) ||
      p.city.toLowerCase().includes(query)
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

  res.json({ success: true, count: result.length, data: result });
});

// GET single property
router.get('/:id', (req, res) => {
  const property = properties.find(p => p.id === req.params.id);
  if (!property) return res.status(404).json({ success: false, message: 'Property not found' });
  res.json({ success: true, data: property });
});

// GET featured properties
router.get('/featured', (req, res) => {
  const featured = properties.filter(p => p.featured).slice(0, 6);
  res.json({ success: true, data: featured });
});

module.exports = router;
