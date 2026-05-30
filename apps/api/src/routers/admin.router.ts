import express from 'express';
import { requireAuth } from '../middleware/auth';
import { getAdminStats } from '../controllers/admin.controller';

const router = express.Router();

router.get('/stats', requireAuth, getAdminStats);

export default router;
