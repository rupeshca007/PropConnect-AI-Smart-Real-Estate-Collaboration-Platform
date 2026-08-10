const mongoose = require('mongoose');
const logger = require('../utils/logger');
const seedDatabase = require('./seed');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/propconnect', {
      serverSelectionTimeoutMS: 3000,
    });
    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
    await seedDatabase();
  } catch (err) {
    logger.warn(`⚠️ MongoDB not reachable (${err.message}). Running with in-memory resilient fallback.`);
  }
};

module.exports = connectDB;
