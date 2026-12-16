const { ApiError } = require('../utils/helpers');

// Small in-memory rate limiter (no extra package needed).
// On Vercel every serverless instance keeps its own counter, so this is a best-effort guard
// against accidental spam / cost spikes, not a hard security boundary.
const buckets = new Map();

module.exports = ({ windowMs = 60_000, max = 15, keyFn } = {}) => (req, res, next) => {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.ip || 'unknown';
  const key = `${req.baseUrl}:${keyFn ? keyFn(req) : ip}`;
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || now > b.reset) b = { count: 0, reset: now + windowMs };
  b.count += 1;
  buckets.set(key, b);
  if (buckets.size > 5000) for (const [k, v] of buckets) if (now > v.reset) buckets.delete(k);
  if (b.count > max) {
    res.set('Retry-After', String(Math.ceil((b.reset - now) / 1000)));
    return next(new ApiError(429, 'You are sending messages too quickly. Please wait a moment.'));
  }
  next();
};
