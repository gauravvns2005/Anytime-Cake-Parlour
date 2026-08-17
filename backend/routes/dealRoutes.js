import express from 'express';
import { getDeals, createDeal, updateDeal, deleteDeal } from '../controllers/dealController.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.get('/', getDeals);
router.post('/', protectAdmin, createDeal);
router.put('/:id', protectAdmin, updateDeal);
router.delete('/:id', protectAdmin, deleteDeal);

export default router;
