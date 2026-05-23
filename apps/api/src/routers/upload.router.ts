import express from 'express';
import { uploadLogo } from '../controllers/chatbots.controller';
import { requireAuth } from '../middleware/auth';
import multer from 'multer';

const upload = multer({ dest: 'uploads/' });
const router = express.Router();

router.post('/', requireAuth, upload.any(), uploadLogo);

export default router;
