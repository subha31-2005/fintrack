import express from 'express';
import {
  addTransaction,
  getTransactions,
  getTransactionById,
  editTransaction,
  deleteTransaction,
  getFinancialSummary,
} from '../controllers/transactionController.js';
import { protect } from '../middleware/auth.js';
import { transactionValidator } from '../validators/transactionValidators.js';

const router = express.Router();

// Apply protection middleware to all transaction routes
router.use(protect);

// Summary totals (Must be declared before /:id)
router.get('/summary', getFinancialSummary);

// Base CRUD endpoints
router.route('/')
  .post(transactionValidator, addTransaction)
  .get(getTransactions);

router.route('/:id')
  .get(getTransactionById)
  .put(transactionValidator, editTransaction)
  .delete(deleteTransaction);

export default router;
