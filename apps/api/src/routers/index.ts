import express from 'express';
import chatbotsRouter from './chatbots.router';
import documentsRouter from './documents.router';
import chatRouter from './chat.router';
import conversationsRouter from './conversations.router';
import publicRouter from './public.router';
import organizationsRouter from './organizations.router';
import uploadRouter from './upload.router';
import ticketsRouter from './tickets.router';
import bookingsRouter from './bookings.router';
import contactRouter from './contact.router';
import adminRouter from './admin.router';
import { dashboardCors, widgetCors } from '../middleware/cors';

const router = express.Router();

router.use('/chatbots', dashboardCors, chatbotsRouter);
router.use('/chatbots', dashboardCors, documentsRouter);
router.use('/chat', widgetCors, chatRouter);
router.use('/conversations', dashboardCors, conversationsRouter);
router.use('/public', widgetCors, publicRouter);
router.use('/organizations', dashboardCors, organizationsRouter);
router.use('/upload', dashboardCors, uploadRouter);
router.use('/tickets', dashboardCors, ticketsRouter);
router.use('/bookings', dashboardCors, bookingsRouter);
router.use('/contact', widgetCors, contactRouter);
router.use('/admin', dashboardCors, adminRouter);

export default router;
