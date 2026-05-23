import express from 'express';
import { getConversationMessages, deleteConversation, updateConversation, assignConversation, updateConversationMode, updateConversationStatus, sendAgentMessage } from '../controllers/conversations.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const chatRateLimiter = rateLimiter({ capacity: 10, refillRate: 10, interval: '1 m' });

const router = express.Router();

router.get('/:id/messages', requireAuth, getConversationMessages);
router.delete('/:id', requireAuth, deleteConversation);
router.patch('/:id', requireAuth, express.json(), updateConversation);
router.put('/:id/assign', requireAuth, assignConversation);
router.put('/:id/mode', requireAuth, updateConversationMode);
router.put('/:id/status', requireAuth, updateConversationStatus);
router.post('/:id/agent-message', requireAuth, sendAgentMessage);

export default router;
