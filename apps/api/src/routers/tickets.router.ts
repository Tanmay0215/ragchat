import express from 'express';
import { requireAuth } from '../middleware/auth';
import { createTicket, updateTicket, deleteTicket } from '../controllers/tickets.controller';

const router = express.Router();

router.use(requireAuth);

router.post('/', createTicket);
router.patch('/:id', updateTicket);
router.delete('/:id', deleteTicket);

export default router;
