import Goal from '../models/Goal.js';
import Notification from '../models/Notification.js';

// @desc    Get all user savings goals
// @route   GET /api/goals
// @access  Private
export const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ user: req.user.id }).sort({ deadline: 1 });

    res.status(200).json({
      success: true,
      message: 'Savings goals retrieved successfully',
      data: goals,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Add new savings goal
// @route   POST /api/goals
// @access  Private
export const addGoal = async (req, res) => {
  const { name, targetAmount, currentAmount, deadline } = req.body;

  try {
    const goal = await Goal.create({
      user: req.user.id,
      name,
      targetAmount,
      currentAmount: currentAmount || 0,
      deadline: new Date(deadline),
    });

    res.status(201).json({
      success: true,
      message: 'Savings goal created successfully',
      data: goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Update savings goal (name, target, current amount, deadline)
// @route   PUT /api/goals/:id
// @access  Private
export const updateGoal = async (req, res) => {
  const { name, targetAmount, currentAmount, deadline } = req.body;

  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user.id });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found',
        data: null,
      });
    }

    const previousAmount = goal.currentAmount;

    if (name !== undefined) goal.name = name;
    if (targetAmount !== undefined) goal.targetAmount = targetAmount;
    if (currentAmount !== undefined) goal.currentAmount = currentAmount;
    if (deadline !== undefined) goal.deadline = new Date(deadline);

    await goal.save();

    // Trigger notification if savings goal completed just now
    if (goal.currentAmount >= goal.targetAmount && previousAmount < goal.targetAmount) {
      await Notification.create({
        user: req.user.id,
        title: `🎉 Savings Goal Completed: ${goal.name}`,
        message: `Congratulations! You reached your savings target of $${goal.targetAmount.toFixed(2)} for "${goal.name}".`,
        type: 'goal',
        isRead: false
      });
    }

    res.status(200).json({
      success: true,
      message: 'Savings goal updated successfully',
      data: goal,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Delete savings goal
// @route   DELETE /api/goals/:id
// @access  Private
export const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Savings goal not found or unauthorized',
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Savings goal deleted successfully',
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
