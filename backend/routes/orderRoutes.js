import express from 'express';
import {
  createOrder, verifyPayment, getMyOrders,
  getOrderById, getAllAdminOrders, updateOrderStatus, cancelMyOrder
} from '../controllers/orderController.js';
import { protectUser, optionalUser } from '../middleware/authMiddleware.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.post('/', optionalUser, createOrder);
router.post('/verify-payment', verifyPayment);
router.get('/my-orders', protectUser, getMyOrders);
router.get('/admin/all', protectAdmin, getAllAdminOrders);
router.get('/:id', getOrderById);
router.put('/:id/cancel', cancelMyOrder);
router.put('/admin/:id/status', protectAdmin, updateOrderStatus);

export default router;
