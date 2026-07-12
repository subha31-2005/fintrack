import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';
import Category from '../models/Category.js';
import Notification from '../models/Notification.js';

// Helper to format Date into YYYY-MM
const getYearMonth = (dateString) => {
  const d = new Date(dateString);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

// Helper to update budget spent amount
const updateBudgetSpent = async (userId, categoryId, month, amountOffset) => {
  try {
    const budget = await Budget.findOne({ user: userId, category: categoryId, month });
    if (budget) {
      const oldSpent = budget.spentAmount;
      budget.spentAmount = Math.max(0, budget.spentAmount + amountOffset);
      await budget.save();

      // Check if budget exceeded and create notification
      if (budget.spentAmount > budget.limitAmount && oldSpent <= budget.limitAmount) {
        const cat = await Category.findById(categoryId);
        await Notification.create({
          user: userId,
          title: `Budget Exceeded: ${cat ? cat.name : 'Category'}`,
          message: `Your spending on ${cat ? cat.name : 'Category'} has reached $${budget.spentAmount.toFixed(2)}, exceeding your monthly limit of $${budget.limitAmount.toFixed(2)}.`,
          type: 'budget',
          isRead: false
        });
      }
    }
  } catch (error) {
    console.error('Failed to update budget spent amount:', error.message);
  }
};

// @desc    Add new transaction
// @route   POST /api/transactions
// @access  Private
export const addTransaction = async (req, res) => {
  const { title, amount, type, category, date, paymentMethod, notes } = req.body;

  try {
    const transactionDate = date ? new Date(date) : new Date();

    const transaction = await Transaction.create({
      user: req.user.id,
      title,
      amount,
      type,
      category,
      date: transactionDate,
      paymentMethod,
      notes,
    });

    // Populate category information for response
    const populated = await Transaction.findById(transaction._id).populate('category', 'name color icon');

    // If type is expense, update corresponding budget spentAmount
    if (type === 'expense') {
      const month = getYearMonth(transactionDate);
      await updateBudgetSpent(req.user.id, category, month, amount);
    }

    res.status(201).json({
      success: true,
      message: 'Transaction added successfully',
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

// @desc    Get all transactions with search, filter, sort, pagination
// @route   GET /api/transactions
// @access  Private
export const getTransactions = async (req, res) => {
  try {
    const { 
      search, 
      type, 
      category, 
      paymentMethod, 
      startDate, 
      endDate, 
      sortBy = 'date', 
      sortOrder = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    // Build Query
    const query = { user: req.user.id };

    // Filter by type (income/expense)
    if (type) {
      query.type = type;
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by payment method
    if (paymentMethod) {
      query.paymentMethod = paymentMethod;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        query.date.$gte = new Date(startDate);
      }
      if (endDate) {
        query.date.$lte = new Date(endDate);
      }
    }

    // Search by title or notes
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } }
      ];
    }

    // Sort setup
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Pagination calculations
    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    // Execute queries
    const transactions = await Transaction.find(query)
      .populate('category', 'name color icon')
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Transactions retrieved successfully',
      data: {
        transactions,
        pagination: {
          total,
          pages: Math.ceil(total / limitNum),
          page: pageNum,
          limit: limitNum
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Get single transaction by ID
// @route   GET /api/transactions/:id
// @access  Private
export const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id })
      .populate('category', 'name color icon');

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
        data: null
      });
    }

    res.status(200).json({
      success: true,
      message: 'Transaction retrieved successfully',
      data: transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Edit transaction
// @route   PUT /api/transactions/:id
// @access  Private
export const editTransaction = async (req, res) => {
  const { title, amount, type, category, date, paymentMethod, notes } = req.body;

  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
        data: null
      });
    }

    // Keep old values to recalculate budget
    const oldType = transaction.type;
    const oldAmount = transaction.amount;
    const oldCategory = transaction.category;
    const oldMonth = getYearMonth(transaction.date);

    // Update fields
    if (title !== undefined) transaction.title = title;
    if (amount !== undefined) transaction.amount = amount;
    if (type !== undefined) transaction.type = type;
    if (category !== undefined) transaction.category = category;
    if (date !== undefined) transaction.date = new Date(date);
    if (paymentMethod !== undefined) transaction.paymentMethod = paymentMethod;
    if (notes !== undefined) transaction.notes = notes;

    const updatedTransaction = await transaction.save();
    const populated = await Transaction.findById(updatedTransaction._id).populate('category', 'name color icon');

    // Recalculate budgets:
    const newMonth = getYearMonth(transaction.date);

    // 1. Remove old amount from old budget if old type was expense
    if (oldType === 'expense') {
      await updateBudgetSpent(req.user.id, oldCategory, oldMonth, -oldAmount);
    }

    // 2. Add new amount to new budget if new type is expense
    if (transaction.type === 'expense') {
      await updateBudgetSpent(req.user.id, transaction.category, newMonth, transaction.amount);
    }

    res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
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

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user.id });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
        data: null
      });
    }

    // If expense, deduct from budget spent
    if (transaction.type === 'expense') {
      const month = getYearMonth(transaction.date);
      await updateBudgetSpent(req.user.id, transaction.category, month, -transaction.amount);
    }

    await Transaction.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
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

// @desc    Get dashboard totals (Balance, Income, Expenses, Savings)
// @route   GET /api/transactions/summary
// @access  Private
export const getFinancialSummary = async (req, res) => {
  try {
    // Single aggregation pipeline — runs entirely in MongoDB, never loads all documents into Node
    const [result] = await Transaction.aggregate([
      { $match: { user: new mongoose.Types.ObjectId(req.user.id) } },
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] }
          },
          totalExpenses: {
            $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] }
          }
        }
      }
    ]);

    const totalIncome = result?.totalIncome || 0;
    const totalExpenses = result?.totalExpenses || 0;
    const totalBalance = totalIncome - totalExpenses;
    const savings = Math.max(0, totalBalance);

    res.status(200).json({
      success: true,
      message: 'Financial summary retrieved successfully',
      data: { totalBalance, totalIncome, totalExpenses, savings }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};
