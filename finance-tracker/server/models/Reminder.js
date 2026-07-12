import mongoose from 'mongoose';

const ReminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please add a reminder title'],
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Please add a bill amount'],
      min: [0.01, 'Bill amount must be greater than zero'],
    },
    dueDate: {
      type: Date,
      required: [true, 'Please specify the bill due date'],
    },
    repeat: {
      type: String,
      required: [true, 'Please specify a repeat schedule'],
      enum: ['none', 'daily', 'weekly', 'monthly', 'yearly'],
      default: 'none',
    },
    status: {
      type: String,
      required: [true, 'Please specify bill status'],
      enum: ['pending', 'paid'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

const Reminder = mongoose.model('Reminder', ReminderSchema);
export default Reminder;
