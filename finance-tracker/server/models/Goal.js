import mongoose from 'mongoose';

const GoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Please add a savings goal name'],
      trim: true,
    },
    targetAmount: {
      type: Number,
      required: [true, 'Please add a target savings amount'],
      min: [0.01, 'Target must be greater than zero'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, 'Current savings amount cannot be negative'],
    },
    deadline: {
      type: Date,
      required: [true, 'Please specify the target deadline date'],
    },
  },
  {
    timestamps: true,
  }
);

const Goal = mongoose.model('Goal', GoalSchema);
export default Goal;
