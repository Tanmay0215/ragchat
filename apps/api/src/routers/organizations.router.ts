import express from 'express';
import { createOrganization, getOrganizations, joinOrganization, getOrganizationMembers, deleteOrganization, updateOrganization, mockInviteMember } from '../controllers/organizations.controller';
import { requireAuth } from '../middleware/auth';

const router = express.Router();

router.use(requireAuth)

router.post('/', createOrganization);
router.get('/', getOrganizations);
router.post('/join', joinOrganization);
router.get('/:id/members', getOrganizationMembers);
router.delete('/:id', deleteOrganization);
router.put('/:id', updateOrganization);
router.post('/:id/mock-invite', mockInviteMember);

export default router;
