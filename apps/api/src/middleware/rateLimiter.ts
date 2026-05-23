import { Ratelimit } from '@upstash/ratelimit';
import { redis } from '../lib/redis';
import { Request, Response, NextFunction } from 'express';

// Define the shape of options used for our token bucket
interface RateLimiterOptions {
  refillRate?: number;    // Tokens refilled per interval
  interval?: '10 s' | '1 m' | '1 h' | '1 d'; // The time interval
  capacity?: number;      // Maximum number of tokens in the bucket
}

export const rateLimiter = (options: RateLimiterOptions = {}) => {
  const refillRate = options.refillRate || 10;
  const interval = options.interval || '1 m';
  const capacity = options.capacity || 10;

  // Create an Upstash Ratelimit using the token bucket algorithm
  const ratelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.tokenBucket(refillRate, interval, capacity),
    analytics: true,
    prefix: 'ratelimit:api', // Prefix for redis keys
  });

  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const ip = req.ip || req.headers['x-forwarded-for'] || 'anonymous';
      const identifier = Array.isArray(ip) ? ip[0] : ip;
      
      const { success, limit, reset, remaining } = await ratelimit.limit(identifier);

      res.setHeader('X-RateLimit-Limit', limit);
      res.setHeader('X-RateLimit-Remaining', remaining);
      res.setHeader('X-RateLimit-Reset', reset);

      if (!success) {
        res.status(429).json({ error: 'Too many requests. Please try again later.' });
        return;
      }

      next();
    } catch (error) {
      console.error('Upstash Rate Limiter Error:', error);
      // Fail open to avoid blocking legitimate users on Redis failure
      next();
    }
  };
};
