const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/propconnect');
    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (err) {
    logger.error(`❌ MongoDB connection failed: ${err.message}`);
    logger.warn('⚠️  Running in demo mode without database. All data is in-memory.');
    // Don't exit — allow app to run with mock data
  }
};

module.exports = connectDB;
