import express from 'express';
import {
  getCategories, getAllAdminCategories,
  createCategory, updateCategory, deleteCategory
} from '../controllers/categoryController.js';
import { protectAdmin } from '../middleware/adminAuthMiddleware.js';

const router = express.Router();

router.get('/', getCategories);
router.get('/admin/all', protectAdmin, getAllAdminCategories);
router.post('/', protectAdmin, createCategory);
router.put('/:id', protectAdmin, updateCategory);
router.delete('/:id', protectAdmin, deleteCategory);

export default router;
