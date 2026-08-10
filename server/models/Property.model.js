const mongoose = require('mongoose');

const PropertySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true, trim: true },
  type: { type: String, required: true, enum: ['apartment', 'villa', 'house', 'penthouse', 'commercial'] },
  listingType: { type: String, required: true, enum: ['sale', 'rent'] },
  price: { type: Number, required: true },
  priceLabel: { type: String },
  area: { type: Number, required: true },
  bedrooms: { type: Number, default: 1 },
  bathrooms: { type: Number, default: 1 },
  parking: { type: Number, default: 0 },
  floor: { type: Number, default: 0 },
  totalFloors: { type: Number, default: 1 },
  furnished: { type: String, default: 'Unfurnished' },
  age: { type: Number, default: 0 },
  locality: { type: String, required: true, trim: true },
  city: { type: String, default: 'Bangalore' },
  address: { type: String, required: true },
  
  // GeoJSON 2dsphere format: [longitude, latitude]
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [lng, lat]
      required: true
    }
  },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },

  description: { type: String },
  amenities: [{ type: String }],
  images: [{ type: String }],
  broker: {
    id: String,
    name: String,
    phone: String,
    avatar: String,
    rating: Number,
    reviews: Number,
    verified: Boolean
  },
  ownerId: { type: String },
  rating: { type: Number, default: 4.5 },
  livabilityScore: { type: Number, default: 85 },
  verified: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  postedAt: { type: Date, default: Date.now },
  emi: { type: Number },
  pricePerSqft: { type: Number },
  possession: { type: String, default: 'Ready to Move' },
  tags: [{ type: String }],
  nearbyPlaces: {
    metro: [String],
    hospital: [String],
    schools: [String],
    restaurants: [String]
  }
}, { timestamps: true });

// Geospatial 2dsphere Index
PropertySchema.index({ location: '2dsphere' });

// Compound Filter Indexes for High-Performance Queries
PropertySchema.index({ locality: 1, price: 1 });
PropertySchema.index({ listingType: 1, bedrooms: 1, price: 1 });
PropertySchema.index({ featured: 1, postedAt: -1 });

// Full-Text Search Index
PropertySchema.index({
  title: 'text',
  description: 'text',
  locality: 'text',
  address: 'text',
  tags: 'text'
});

module.exports = mongoose.model('Property', PropertySchema);
