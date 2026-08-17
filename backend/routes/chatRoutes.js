import express from 'express';
import { getChatHistory, getActiveChatUsers } from '../controllers/chatController.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.get('/history/:userId', getChatHistory);
router.get('/admin/active-users', protectAdmin, getActiveChatUsers);

export default router;
