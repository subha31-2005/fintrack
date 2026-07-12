import express from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  uploadAvatar,
  forgotPassword,
  resetPassword,
  changePassword,
  deleteAccount,
  verifyEmail,
  resendOTP,
  sendSecurityOTP,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../utils/upload.js';
import {
  registerValidator,
  loginValidator,
  changePasswordValidator,
  resetPasswordValidator,
} from '../validators/authValidators.js';

const router = express.Router();

// Public auth endpoints
router.post('/register', registerValidator, registerUser);
router.post('/login', loginValidator, loginUser);
router.post('/verify-email', verifyEmail);
router.post('/resend-otp', resendOTP);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPasswordValidator, resetPassword);

// Protected endpoints (require JWT)
router.post('/logout', protect, logoutUser);
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.post('/upload-avatar', protect, upload.single('avatar'), uploadAvatar);
router.put('/change-password', protect, changePasswordValidator, changePassword);
router.post('/send-security-otp', protect, sendSecurityOTP);
router.delete('/delete-account', protect, deleteAccount);

export default router;
