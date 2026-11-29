/**
 * Sliding-window in-memory rate limiter for authentication routes
 * to mitigate brute-force login and automated signup abuse.
 */
export function createRateLimiter({ windowMs = 15 * 60 * 1000, maxRequests = 40 } = {}) {
  const hits = new Map();

  function pruneExpired(now) {
    if (hits.size < 500) return;
    for (const [key, entry] of hits.entries()) {
      if (now >= entry.resetAt) hits.delete(key);
    }
  }

  return function rateLimitMiddleware(req, res, next) {
    const now = Date.now();
    pruneExpired(now);

    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const current = hits.get(key);

    if (!current || now >= current.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    current.count += 1;
    if (current.count > maxRequests) {
      const retrySeconds = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retrySeconds));
      res.status(429).json({
        error: 'Too many authentication attempts. Please wait a moment and try again.',
      });
      return;
    }

    next();
  };
}

export const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 40,
});

export const accountRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 120,
});
