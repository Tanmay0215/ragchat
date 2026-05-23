import { Redis } from '@upstash/redis';
import dotenv from 'dotenv';

dotenv.config();

// Ensure these environment variables are set in your .env or platform
export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || '',
  token: process.env.UPSTASH_REDIS_REST_TOKEN || '',
});
