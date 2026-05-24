import express from 'express';
import { requireAuth } from '../middleware/auth';
import { createTicket, updateTicket, deleteTicket } from '../controllers/tickets.controller';

const router = express.Router();

router.post('/', requireAuth, createTicket);
router.patch('/:id', requireAuth, updateTicket);
router.delete('/:id', requireAuth, deleteTicket);

export default router;
