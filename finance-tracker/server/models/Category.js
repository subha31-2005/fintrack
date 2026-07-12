import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Null represents a default category created by system, available to all users
    },
    name: {
      type: String,
      required: [true, 'Please add a category name'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Please specify category type'],
      enum: ['income', 'expense'],
    },
    color: {
      type: String,
      default: '#4f6db3', // Default brand color
    },
    icon: {
      type: String,
      default: 'Folder', // Lucide icon reference
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a user cannot duplicate a category name for the same type
CategorySchema.index({ user: 1, name: 1, type: 1 }, { unique: true });

const Category = mongoose.model('Category', CategorySchema);
export default Category;
