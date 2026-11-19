// src/utils/security/rateLimiter.js
// Rate limiting utility for API endpoints (mobile companion, LAN host, etc.)

// In-memory rate limiter (for single-process deployments)
// For production, use Redis or similar distributed store.

const RATE_LIMITS = {
  // Login attempts: 5 per 15 minutes per IP/identifier
  LOGIN: {
    max: 5,
    windowMs: 15 * 60 * 1000,
  },
  // API calls: 100 per minute per IP
  API: {
    max: 100,
    windowMs: 60 * 1000,
  },
  // Mobile companion handshake: 20 per minute
  MOBILE_HANDSHAKE: {
    max: 20,
    windowMs: 60 * 1000,
  },
  // Admin actions: 30 per minute
  ADMIN_ACTION: {
    max: 30,
    windowMs: 60 * 1000,
  },
};

class RateLimiter {
  constructor() {
    this.counts = new Map();
  }

  /**
   * Check if a request is allowed.
   * @param {string} key - Identifier key (IP, user ID, endpoint)
   * @param {string} limitType - Which rate limit to use (LOGIN, API, etc.)
   * @returns {{ allowed: boolean, remaining: number, resetTime: number }}
   */
  check(key, limitType = 'API') {
    const limit = RATE_LIMITS[limitType];
    if (!limit) {
      return { allowed: true, remaining: Infinity, resetTime: Date.now() + 60000 };
    }

    const now = Date.now();
    const windowStart = now - limit.windowMs;

    // Clean up old entries for this key
    if (this.counts.has(key)) {
      const entries = this.counts.get(key);
      const recentEntries = [];
      for (const [timestamp, count] of entries) {
        if (timestamp >= windowStart) {
          recentEntries.push([timestamp, count]);
        }
      }
      this.counts.set(key, recentEntries);
    } else {
      this.counts.set(key, []);
    }

    const entries = this.counts.get(key);
    // Sum counts in current window
    const count = entries.reduce((sum, [, c]) => sum + c, 0);

    if (count >= limit.max) {
      return {
        allowed: false,
        remaining: 0,
        resetTime: now + limit.windowMs,
        message: `Rate limit exceeded for ${limitType}. Try again later.`,
      };
    }

    // Add one to count
    const lastEntry = entries[entries.length - 1];
    if (lastEntry && lastEntry[0] >= windowStart) {
      entries[entries.length - 1][1] = lastEntry[1] + 1;
    } else {
      entries.push([now, 1]);
    }

    return {
      allowed: true,
      remaining: limit.max - count - 1,
      resetTime: now + limit.windowMs,
    };
  }

  /**
   * Reset rate limit for a key (e.g., on successful login or admin unlock)
   */
  reset(key, limitType = 'API') {
    if (this.counts.has(key)) {
      this.counts.delete(key);
    }
  }

  /**
   * Get current status for a key
   */
  getStatus(key, limitType = 'API') {
    const limit = RATE_LIMITS[limitType];
    if (!limit) return null;
    const now = Date.now();
    const windowStart = now - limit.windowMs;

    if (!this.counts.has(key)) {
      return { count: 0, remaining: limit.max, resetTime: now + limit.windowMs };
    }

    const entries = this.counts.get(key);
    const count = entries.reduce((sum, [, c]) => sum + c, 0);
    const remaining = Math.max(0, limit.max - count);

    return { count, remaining, resetTime: now + limit.windowMs };
  }
}

export const rateLimiter = new RateLimiter();

// Convenience function for Express-style middleware
export function getRateLimitMiddleware(limitType = 'API') {
  return (req, res, next) => {
    // In real usage, req.ip would be the client IP
    const ip = req?.ip || req?.headers?.['x-forwarded-for'] || 'unknown';
    const key = `${limitType}:${ip}`;

    const result = rateLimiter.check(key, limitType);
    if (!result.allowed) {
      console.warn(`[RateLimiter] ${result.message}`);
      return res?.status?.(429)?.json?.({
        error: 'Too Many Requests',
        message: result.message,
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
      });
    }

    next();
  };
}
