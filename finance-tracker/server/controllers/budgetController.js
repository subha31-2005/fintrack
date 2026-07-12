import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import Category from '../models/Category.js';

// Helper to query spending on a specific category and month
const calculateCategorySpending = async (userId, categoryId, month) => {
  const startDate = new Date(`${month}-01T00:00:00.000Z`);
  const year = parseInt(month.split('-')[0], 10);
  const monthNum = parseInt(month.split('-')[1], 10);
  // Last day of the month
  const endDate = new Date(year, monthNum, 0, 23, 59, 59, 999);

  const result = await Transaction.aggregate([
    {
      $match: {
        user: userId,
        category: categoryId,
        type: 'expense',
        date: { $gte: startDate, $lte: endDate }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' }
      }
    }
  ]);

  return result.length > 0 ? result[0].total : 0;
};

// @desc    Get all budgets for current month
// @route   GET /api/budgets
// @access  Private
export const getBudgets = async (req, res) => {
  const { month } = req.query; // YYYY-MM

  try {
    const filter = { user: req.user.id };
    if (month) {
      filter.month = month;
    }

    const budgets = await Budget.find(filter)
      .populate('category', 'name color icon');

    res.status(200).json({
      success: true,
      message: 'Budgets retrieved successfully',
      data: budgets,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Add new category budget
// @route   POST /api/budgets
// @access  Private
export const addBudget = async (req, res) => {
  const { category, limitAmount, month } = req.body;

  try {
    // Check if budget already exists for this category and month
    const existingBudget = await Budget.findOne({
      user: req.user.id,
      category,
      month
    });

    if (existingBudget) {
      return res.status(400).json({
        success: false,
        message: 'A budget limit is already set for this category and month',
        data: null
      });
    }

    // Calculate spent amount based on existing transactions in that month
    const categoryObjectId = new (await import('mongoose')).default.Types.ObjectId(category);
    const spentAmount = await calculateCategorySpending(req.user.id, categoryObjectId, month);

    const budget = await Budget.create({
      user: req.user.id,
      category,
      limitAmount,
      spentAmount,
      month
    });

    const populated = await Budget.findById(budget._id).populate('category', 'name color icon');

    res.status(201).json({
      success: true,
      message: 'Budget limit set successfully',
      data: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Update budget limit
// @route   PUT /api/budgets/:id
// @access  Private
export const updateBudget = async (req, res) => {
  const { limitAmount } = req.body;

  try {
    const budget = await Budget.findOne({ _id: req.params.id, user: req.user.id });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget limit not found',
        data: null,
      });
    }

    if (limitAmount !== undefined) {
      budget.limitAmount = limitAmount;
    }

    await budget.save();
    const populated = await Budget.findById(budget._id).populate('category', 'name color icon');

    res.status(200).json({
      success: true,
      message: 'Budget limit updated successfully',
      data: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Delete budget limit
// @route   DELETE /api/budgets/:id
// @access  Private
export const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found or unauthorized',
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Budget limit deleted successfully',
      data: null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};
