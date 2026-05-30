import express from 'express';
import { createDemoRequest } from '../controllers/contact.controller';
import { rateLimiter } from '../middleware/rateLimiter';

const contactRateLimiter = rateLimiter({ capacity: 5, refillRate: 5, interval: '1 h' });

const router = express.Router();

router.post('/demo', contactRateLimiter, createDemoRequest);

export default router;
