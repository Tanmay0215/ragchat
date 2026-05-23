import express from 'express';
import chatbotsRouter from './chatbots.router';
import documentsRouter from './documents.router';
import chatRouter from './chat.router';
import conversationsRouter from './conversations.router';
import publicRouter from './public.router';
import organizationsRouter from './organizations.router';
import uploadRouter from './upload.router';

const router = express.Router();

router.use('/chatbots', chatbotsRouter);
router.use('/chatbots', documentsRouter);
router.use('/chat', chatRouter);
router.use('/conversations', conversationsRouter);
router.use('/public', publicRouter);
router.use('/organizations', organizationsRouter);
router.use('/upload', uploadRouter);

export default router;
