import express from 'express';
import {
  getCategories,
  addCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getCategories)
  .post(addCategory);

router.route('/:id')
  .delete(deleteCategory);

export default router;
