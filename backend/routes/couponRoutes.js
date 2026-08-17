import express from 'express';
import {
  applyCoupon, getCoupons, createCoupon, updateCoupon, deleteCoupon
} from '../controllers/couponController.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.post('/apply', applyCoupon);
router.get('/', getCoupons);
router.post('/', protectAdmin, createCoupon);
router.put('/:id', protectAdmin, updateCoupon);
router.delete('/:id', protectAdmin, deleteCoupon);

export default router;
