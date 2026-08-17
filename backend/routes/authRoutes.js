import express from 'express';
import { syncUser, adminLogin, getAdminProfile } from '../controllers/authController.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.post('/sync-user', syncUser);
router.post('/admin-login', adminLogin);
router.get('/admin-profile', protectAdmin, getAdminProfile);

export default router;
