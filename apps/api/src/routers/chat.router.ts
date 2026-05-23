import express from 'express';
import { chatWithWidget } from '../controllers/chat.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const chatRateLimiter = rateLimiter({ capacity: 10, refillRate: 10, interval: '1 m' });

const router = express.Router();

router.post('/:widgetId', chatRateLimiter, chatWithWidget);

export default router;
