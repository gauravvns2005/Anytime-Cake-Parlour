import express from 'express';
import {
  getCakeReviews, addReview, getAllAdminReviews,
  toggleHideReview, deleteReview
} from '../controllers/reviewController.js';
import { protectUser } from '../middleware/authMiddleware.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.get('/cake/:cakeId', getCakeReviews);
router.post('/', protectUser, addReview);
router.get('/admin/all', protectAdmin, getAllAdminReviews);
router.put('/admin/:id/toggle-hide', protectAdmin, toggleHideReview);
router.delete('/admin/:id', protectAdmin, deleteReview);

export default router;
