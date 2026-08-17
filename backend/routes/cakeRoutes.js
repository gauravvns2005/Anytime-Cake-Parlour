import express from 'express';
import {
  getCakes, getHomepageCakes, getCakeBySlug,
  getAllAdminCakes, createCake, updateCake, deleteCake, getPublicStats
} from '../controllers/cakeController.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/', getCakes);
router.get('/featured', getHomepageCakes);
router.get('/public/stats', getPublicStats);
router.get('/admin/all', protectAdmin, getAllAdminCakes);
router.get('/:slug', getCakeBySlug);

router.post('/', protectAdmin, upload.array('images', 5), createCake);
router.put('/:id', protectAdmin, upload.array('images', 5), updateCake);
router.delete('/:id', protectAdmin, deleteCake);

export default router;
