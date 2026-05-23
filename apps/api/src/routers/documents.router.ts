import express from 'express';
import { uploadDocumentFile, addDocumentLink, getDocuments, deleteDocument, updateDocumentPublicStatus } from '../controllers/documents.controller';
import { requireAuth } from '../middleware/auth';
import { rateLimiter } from '../middleware/rateLimiter';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const chatRateLimiter = rateLimiter({ capacity: 10, refillRate: 10, interval: '1 m' });

const router = express.Router();

router.put('/:id/file', requireAuth, upload.any(), uploadDocumentFile);
router.post('/:id/link', requireAuth, express.json(), addDocumentLink);
router.get('/:id/documents', requireAuth, getDocuments);
router.delete('/:id/documents/:docId', requireAuth, deleteDocument);
router.put('/:id/documents/:docId/public', requireAuth, updateDocumentPublicStatus);

export default router;
