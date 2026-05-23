import express from 'express';
import { createOrganization, getOrganizations, joinOrganization, getOrganizationMembers } from '../controllers/organizations.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const chatRateLimiter = rateLimiter({ capacity: 10, refillRate: 10, interval: '1 m' });

const router = express.Router();

router.post('/', requireAuth, createOrganization);
router.get('/', requireAuth, getOrganizations);
router.post('/join', requireAuth, joinOrganization);
router.get('/:id/members', requireAuth, getOrganizationMembers);

export default router;
