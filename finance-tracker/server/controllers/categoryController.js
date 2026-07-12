import Category from '../models/Category.js';

// @desc    Get all categories (system defaults + user custom ones)
// @route   GET /api/categories
// @access  Private
export const getCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      $or: [
        { user: null }, // System default categories
        { user: req.user.id } // User custom categories
      ]
    }).sort({ type: 1, name: 1 });

    res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categories
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Add custom category
// @route   POST /api/categories
// @access  Private
export const addCategory = async (req, res) => {
  const { name, type, color, icon } = req.body;

  try {
    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name and type for the category',
        data: null
      });
    }

    // Check if category already exists for this user (or globally as system default)
    const exists = await Category.findOne({
      name: { $regex: new RegExp(`^${name.trim()}$`, 'i') },
      type,
      $or: [
        { user: null },
        { user: req.user.id }
      ]
    });

    if (exists) {
      return res.status(400).json({
        success: false,
        message: `Category "${name}" already exists for ${type}s`,
        data: null
      });
    }

    const category = await Category.create({
      user: req.user.id,
      name: name.trim(),
      type,
      color,
      icon: icon || 'Folder'
    });

    res.status(201).json({
      success: true,
      message: 'Custom category created successfully',
      data: category
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Delete custom category
// @route   DELETE /api/categories/:id
// @access  Private
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findOne({ _id: req.params.id, user: req.user.id });

    if (!category) {
      // Check if it's a default category to reject delete
      const isDefault = await Category.findById(req.params.id);
      if (isDefault && isDefault.user === null) {
        return res.status(403).json({
          success: false,
          message: 'Default system categories cannot be deleted',
          data: null
        });
      }
      
      return res.status(404).json({
        success: false,
        message: 'Category not found or unauthorized',
        data: null
      });
    }

    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Custom category deleted successfully',
      data: null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};
