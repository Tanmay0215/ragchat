import express from 'express';
import { 
  getPublicChatbot, 
  getPublicConversationMessages, 
  getPublicArticles, 
  getPublicArticle, 
  requestHumanAgent,
  getPublicAvailability,
  createPublicBooking
} from '../controllers/public.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const chatRateLimiter = rateLimiter({ capacity: 10, refillRate: 10, interval: '1 m' });

const router = express.Router();

router.get('/chatbots/:id', getPublicChatbot);
router.get('/conversations/:id/messages', getPublicConversationMessages);
router.get('/chatbots/:widgetId/articles', getPublicArticles);
router.get('/articles/:articleId', getPublicArticle);
router.post('/conversations/:id/request-human', chatRateLimiter, requestHumanAgent);
router.get('/chatbots/:id/availability', getPublicAvailability);
router.post('/chatbots/:id/bookings', createPublicBooking);

export default router;
