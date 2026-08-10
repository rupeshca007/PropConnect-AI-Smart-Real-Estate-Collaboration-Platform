const { getCache, setCache } = require('../config/redis');

/**
 * Express Redis Caching Middleware
 * @param {number} ttlSeconds Cache duration in seconds (default: 60s)
 */
function cacheResponse(ttlSeconds = 60) {
  return async (req, res, next) => {
    // Only cache GET requests
    if (req.method !== 'GET') return next();

    const cacheKey = `propconnect:${req.originalUrl || req.url}`;
    const cachedData = await getCache(cacheKey);

    if (cachedData) {
      res.setHeader('X-Cache', 'HIT');
      return res.json(cachedData);
    }

    res.setHeader('X-Cache', 'MISS');
    const originalJson = res.json.bind(res);

    res.json = (body) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        setCache(cacheKey, body, ttlSeconds);
      }
      return originalJson(body);
    };

    next();
  };
}

module.exports = {
  cacheResponse,
};
