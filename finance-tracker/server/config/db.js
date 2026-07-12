import mongoose from 'mongoose';
import Category from '../models/Category.js';

const defaultCategories = [
  { name: 'Salary', type: 'income', icon: 'Briefcase', color: '#10b981' },
  { name: 'Freelance', type: 'income', icon: 'Laptop', color: '#3b82f6' },
  { name: 'Bonus', type: 'income', icon: 'Gift', color: '#f59e0b' },
  { name: 'Investment', type: 'income', icon: 'TrendingUp', color: '#8b5cf6' },
  { name: 'Food', type: 'expense', icon: 'Utensils', color: '#ef4444' },
  { name: 'Shopping', type: 'expense', icon: 'ShoppingBag', color: '#ec4899' },
  { name: 'Fuel', type: 'expense', icon: 'Fuel', color: '#f97316' },
  { name: 'Education', type: 'expense', icon: 'GraduationCap', color: '#06b6d4' },
  { name: 'Travel', type: 'expense', icon: 'Plane', color: '#14b8a6' },
  { name: 'Healthcare', type: 'expense', icon: 'HeartPulse', color: '#f43f5e' },
  { name: 'Rent', type: 'expense', icon: 'Home', color: '#6b7280' },
  { name: 'Entertainment', type: 'expense', icon: 'Tv', color: '#a855f7' }
];

const seedDefaultCategories = async () => {
  try {
    const count = await Category.countDocuments({ user: null });
    if (count === 0) {
      await Category.insertMany(defaultCategories);
      console.log('Database Seeder: Default income and expense categories seeded.');
    }
  } catch (error) {
    console.error('Database Seeder Error:', error.message);
  }
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/finance-tracker');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Seed default categories
    await seedDefaultCategories();
  } catch (error) {
    console.error(`WARNING: MongoDB Connection Error: ${error.message}`);
    console.error(`Please verify that MongoDB is installed and running locally, or update MONGO_URI in your server/.env file.`);
  }
};

export default connectDB;
