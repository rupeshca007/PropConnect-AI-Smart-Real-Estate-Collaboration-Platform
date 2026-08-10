const Redis = require('ioredis');
const logger = require('../utils/logger');

let redisClient = null;
let isRedisConnected = false;

try {
  const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
  redisClient = new Redis(redisUrl, {
    maxRetriesPerRequest: 1,
    connectTimeout: 2000,
    lazyConnect: true,
    retryStrategy: (times) => (times > 2 ? null : 1000),
  });

  redisClient.connect()
    .then(() => {
      isRedisConnected = true;
      logger.info('⚡ Redis Cache Connected & Operational');
    })
    .catch((err) => {
      logger.warn(`⚠️ Redis not reachable (${err.message}). Running with direct database queries.`);
      isRedisConnected = false;
    });

  redisClient.on('error', (err) => {
    isRedisConnected = false;
  });
} catch (err) {
  logger.warn(`⚠️ Redis initialization skipped: ${err.message}`);
}

async function getCache(key) {
  if (!isRedisConnected || !redisClient) return null;
  try {
    const data = await redisClient.get(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

async function setCache(key, value, ttlSeconds = 120) {
  if (!isRedisConnected || !redisClient) return;
  try {
    await redisClient.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {}
}

async function invalidateCache(pattern = 'propconnect:*') {
  if (!isRedisConnected || !redisClient) return;
  try {
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
      logger.info(`🧹 Redis cache invalidated for ${keys.length} keys`);
    }
  } catch {}
}

module.exports = {
  redisClient,
  isRedisConnected: () => isRedisConnected,
  getCache,
  setCache,
  invalidateCache,
};
