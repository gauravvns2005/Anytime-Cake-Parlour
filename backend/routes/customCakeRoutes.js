import express from 'express';
import {
  createCustomRequest,
  getMyCustomRequests,
  getAllCustomRequestsAdmin,
  updateCustomRequestStatusAdmin
} from '../controllers/customCakeController.js';
import { protectUser, optionalUser } from '../middleware/authMiddleware.js';

const router = express.Router();


router.post('/', optionalUser, createCustomRequest);
router.get('/my-requests', optionalUser, getMyCustomRequests);


router.get('/admin/all', getAllCustomRequestsAdmin);
router.put('/admin/:id/status', updateCustomRequestStatusAdmin);

export default router;
