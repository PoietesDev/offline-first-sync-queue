const createRateLimiter = ({ windowMs = 60_000, maxRequests = 120 } = {}) => {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.headers['x-device-id'] || req.ip || 'unknown';
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now - record.startTime > windowMs) {
      hits.set(key, { startTime: now, count: 1 });
      return next();
    }

    if (record.count >= maxRequests) {
      const retryAfterSec = Math.ceil((windowMs - (now - record.startTime)) / 1000);
      res.set('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message: 'Too many sync requests. Please retry after a moment.',
        retryAfterSec
      });
    }

    record.count += 1;
    next();
  };
};

module.exports = createRateLimiter;