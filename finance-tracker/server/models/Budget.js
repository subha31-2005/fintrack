import mongoose from 'mongoose';

const BudgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    limitAmount: {
      type: Number,
      required: [true, 'Please add a budget limit amount'],
      min: [0.01, 'Limit must be greater than zero'],
    },
    spentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Spent amount cannot be negative'],
    },
    month: {
      type: String, // Format: YYYY-MM (e.g., '2026-07')
      required: [true, 'Please specify the budget month'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate budgets for the same category in the same month
BudgetSchema.index({ user: 1, category: 1, month: 1 }, { unique: true });

const Budget = mongoose.model('Budget', BudgetSchema);
export default Budget;
