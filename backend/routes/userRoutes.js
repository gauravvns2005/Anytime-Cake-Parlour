import express from 'express';
import {
  getUserProfile, updateUserProfile,
  getAllUsersAdmin, toggleBlockUserAdmin, deleteUserAdmin
} from '../controllers/userController.js';
import { protectUser } from '../middleware/authMiddleware.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.get('/profile', protectUser, getUserProfile);
router.put('/profile', protectUser, updateUserProfile);
router.get('/admin/all', protectAdmin, getAllUsersAdmin);
router.put('/admin/:id/toggle-block', protectAdmin, toggleBlockUserAdmin);
router.delete('/admin/:id', protectAdmin, deleteUserAdmin);

export default router;
