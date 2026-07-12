import { body, validationResult } from 'express-validator';

// Middleware to handle validation results
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg, // Return the first error message
      data: errors.array()
    });
  }
  next();
};

export const registerValidator = [
  body('name', 'Name is required').not().isEmpty().trim(),
  body('email', 'Please include a valid email').isEmail().normalizeEmail(),
  body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  validate
];

export const loginValidator = [
  body('email', 'Please include a valid email').isEmail().normalizeEmail(),
  body('password', 'Password is required').exists(),
  validate
];

export const changePasswordValidator = [
  body('currentPassword', 'Current password is required').not().isEmpty(),
  body('newPassword', 'New password must be at least 6 characters').isLength({ min: 6 }),
  validate
];

export const resetPasswordValidator = [
  body('email', 'Please include a valid email').isEmail().normalizeEmail(),
  body('otp', 'Verification code is required').not().isEmpty().trim(),
  body('password', 'New password must be at least 6 characters').isLength({ min: 6 }),
  validate
];
