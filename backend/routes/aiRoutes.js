import express from 'express';
import { generateEmail, rewriteEmail, generateReply } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/generate', generateEmail);
router.post('/rewrite', rewriteEmail);
router.post('/reply', generateReply);

export default router;
