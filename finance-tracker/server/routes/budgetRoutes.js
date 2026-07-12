import express from 'express';
import {
  getBudgets,
  addBudget,
  updateBudget,
  deleteBudget,
} from '../controllers/budgetController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getBudgets)
  .post(addBudget);

router.route('/:id')
  .put(updateBudget)
  .delete(deleteBudget);

export default router;
