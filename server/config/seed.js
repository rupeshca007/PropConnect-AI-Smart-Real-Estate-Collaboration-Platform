const Property = require('../models/Property.model');
const User = require('../models/User.model');
const propertiesData = require('../data/properties.json');
const logger = require('../utils/logger');

async function seedDatabase() {
  try {
    // Seed Properties
    const propertyCount = await Property.countDocuments();
    if (propertyCount === 0) {
      const formattedProperties = propertiesData.map(p => ({
        ...p,
        location: {
          type: 'Point',
          coordinates: [p.lng, p.lat], // [longitude, latitude] for GeoJSON 2dsphere
        },
      }));
      await Property.insertMany(formattedProperties);
      logger.info(`🌱 Database Seeded: ${formattedProperties.length} properties with 2dsphere indexing`);
    }

    // Seed Default Role Users
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      const defaultUsers = [
        {
          name: 'Aarav Patel',
          email: 'demo@propconnect.ai',
          password: 'demo_password_123',
          role: 'buyer',
          avatar: 'AP',
          phone: '+91 98765 00001',
          savedProperties: ['1', '3'],
        },
        {
          name: 'Rajesh Kumar',
          email: 'broker@propconnect.ai',
          password: 'demo_password_123',
          role: 'broker',
          avatar: 'RK',
          phone: '+91 98765 43210',
        },
        {
          name: 'Suresh Reddy',
          email: 'owner@propconnect.ai',
          password: 'demo_password_123',
          role: 'owner',
          avatar: 'SR',
          phone: '+91 98765 55555',
        },
        {
          name: 'Admin Master',
          email: 'admin@propconnect.ai',
          password: 'demo_password_123',
          role: 'admin',
          avatar: 'AU',
          phone: '+91 00000 00000',
        },
      ];

      for (const u of defaultUsers) {
        await User.create(u);
      }
      logger.info('🌱 Database Seeded: Default users (Buyer, Broker, Owner, Admin) created');
    }
  } catch (err) {
    logger.warn(`⚠️ Seeding warning: ${err.message}`);
  }
}

module.exports = seedDatabase;
