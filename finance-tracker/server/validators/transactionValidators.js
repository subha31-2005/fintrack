import { body } from 'express-validator';
import { validate } from './authValidators.js';

export const transactionValidator = [
  body('title', 'Title is required').not().isEmpty().trim(),
  body('amount', 'Amount must be a positive number').isFloat({ min: 0.01 }),
  body('type', 'Type must be income or expense').isIn(['income', 'expense']),
  body('category', 'Category must be a valid ID').isMongoId(),
  body('paymentMethod', 'Payment method must be cash, card, upi, or bank_transfer')
    .isIn(['cash', 'card', 'upi', 'bank_transfer']),
  body('date', 'Please enter a valid date').optional().isISO8601(),
  body('notes').optional().trim(),
  validate
];
