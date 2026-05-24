import express from 'express';
import { getChatbots, getChatbotById, updateChatbot, deleteChatbot, getChatbotAnalytics } from '../controllers/chatbots.controller';
import { updateChatbotOrganization } from '../controllers/organizations.controller';
import { getConversations, createConversation } from '../controllers/conversations.controller';
import { getTicketsForChatbot } from '../controllers/tickets.controller';
import { getBookingsForChatbot } from '../controllers/bookings.controller';
import { requireAuth } from '../middleware/auth';

const router = express.Router();
router.use(requireAuth)

router.get('/', getChatbots);
router.get('/:id', getChatbotById);

router.put('/:id', updateChatbot);
router.delete('/:id', deleteChatbot);
router.get('/:id/analytics', getChatbotAnalytics);
router.put('/:id/organization', updateChatbotOrganization);
router.get('/:id/conversations', getConversations);
router.post('/:id/conversations', createConversation);
router.get('/:id/tickets', getTicketsForChatbot);
router.get('/:id/bookings', getBookingsForChatbot);

export default router;
