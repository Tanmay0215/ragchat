import express from 'express';
import { getChatbots, getChatbotById, updateChatbot, deleteChatbot, getChatbotAnalytics } from '../controllers/chatbots.controller';
import { updateChatbotOrganization } from '../controllers/organizations.controller';
import { getConversations, createConversation } from '../controllers/conversations.controller';
import { getTicketsForChatbot } from '../controllers/tickets.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const chatRateLimiter = rateLimiter({ capacity: 10, refillRate: 10, interval: '1 m' });

const router = express.Router();

router.get('/', requireAuth, getChatbots);
router.get('/:id', requireAuth, getChatbotById);
router.put('/:id', requireAuth, updateChatbot);
router.delete('/:id', requireAuth, deleteChatbot);
router.get('/:id/analytics', requireAuth, getChatbotAnalytics);
router.put('/:id/organization', requireAuth, updateChatbotOrganization);
router.get('/:id/conversations', requireAuth, getConversations);
router.post('/:id/conversations', requireAuth, createConversation);
router.get('/:id/tickets', requireAuth, getTicketsForChatbot);

export default router;
