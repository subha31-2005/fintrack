import Reminder from '../models/Reminder.js';
import Notification from '../models/Notification.js';

// @desc    Get all user bill reminders
// @route   GET /api/reminders
// @access  Private
export const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user.id }).sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      message: 'Reminders retrieved successfully',
      data: reminders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Add new bill reminder
// @route   POST /api/reminders
// @access  Private
export const addReminder = async (req, res) => {
  const { title, amount, dueDate, repeat } = req.body;

  try {
    const reminder = await Reminder.create({
      user: req.user.id,
      title,
      amount,
      dueDate: new Date(dueDate),
      repeat: repeat || 'none',
      status: 'pending',
    });

    // Create a notification for the upcoming bill
    await Notification.create({
      user: req.user.id,
      title: `New Bill Scheduled: ${title}`,
      message: `You scheduled a bill reminder for ${title} of $${amount.toFixed(2)} due on ${new Date(dueDate).toLocaleDateString()}.`,
      type: 'bill',
      isRead: false
    });

    res.status(201).json({
      success: true,
      message: 'Bill reminder created successfully',
      data: reminder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Update reminder details or status
// @route   PUT /api/reminders/:id
// @access  Private
export const updateReminder = async (req, res) => {
  const { title, amount, dueDate, repeat, status } = req.body;

  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, user: req.user.id });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found',
        data: null,
      });
    }

    if (title !== undefined) reminder.title = title;
    if (amount !== undefined) reminder.amount = amount;
    if (dueDate !== undefined) reminder.dueDate = new Date(dueDate);
    if (repeat !== undefined) reminder.repeat = repeat;
    if (status !== undefined) {
      reminder.status = status;
      
      // If marked as paid, notify the user
      if (status === 'paid') {
        await Notification.create({
          user: req.user.id,
          title: `Bill Paid: ${reminder.title}`,
          message: `Your bill for ${reminder.title} of $${reminder.amount.toFixed(2)} has been marked as paid.`,
          type: 'bill',
          isRead: false
        });
      }
    }

    await reminder.save();

    res.status(200).json({
      success: true,
      message: 'Bill reminder updated successfully',
      data: reminder,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null,
    });
  }
};

// @desc    Delete bill reminder
// @route   DELETE /api/reminders/:id
// @access  Private
export const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, user: req.user.id });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found or unauthorized',
        data: null,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Bill reminder deleted successfully',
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
