import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { uploadFile } from '../utils/upload.js';
import { sendEmail } from '../services/emailService.js';

// Helper to generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'super_secret_key_fintrack_2026', {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    // Check if user already exists
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this email address',
        data: null
      });
    }

    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash OTP using crypto (user encrypted at rest)
    const hashedOtp = crypto
      .createHash('sha256')
      .update(otpCode)
      .digest('hex');

    // Create user (password is automatically hashed via Mongoose pre-save)
    const user = await User.create({
      name,
      email,
      password,
      otp: hashedOtp,
      otpExpire: Date.now() + 10 * 60 * 1000, // Valid for 10 minutes
      isVerified: false,
    });

    // Send email with OTP code
    const message = `Welcome to FinTrack, ${name}! Your email verification code is: ${otpCode}\n\nThis OTP is valid for 10 minutes. Please enter this code on the verification screen to complete your registration.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f6db3; text-align: center;">Welcome to FinTrack!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for signing up. To complete your registration, please verify your email address using the 6-digit verification code below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f7fafc; border: 1px dashed #cbd5e0; border-radius: 8px; color: #2d3748;">${otpCode}</span>
        </div>
        <p style="font-size: 12px; color: #a0aec0; text-align: center;">This code will expire in 10 minutes. If you did not sign up for an account, please ignore this email.</p>
      </div>
    `;

    await sendEmail({
      email: user.email,
      subject: 'FinTrack Email Verification Code',
      message,
      html,
    });

    res.status(201).json({
      success: true,
      message: 'Registration successful! Verification code sent to email.',
      data: {
        email: user.email,
        isVerified: false,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials: Email not registered',
        data: null
      });
    }

    // Check if password matches
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials: Password incorrect',
        data: null
      });
    }

    // Check if email is verified
    if (!user.isVerified) {
      // Generate new 6-digit OTP
      const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

      // Hash OTP using crypto
      const hashedOtp = crypto
        .createHash('sha256')
        .update(otpCode)
        .digest('hex');

      user.otp = hashedOtp;
      user.otpExpire = Date.now() + 10 * 60 * 1000; // Valid for 10 minutes
      await user.save();

      // Send email with OTP code
      const message = `Your email verification code is: ${otpCode}\n\nThis OTP is valid for 10 minutes. Please enter this code on the verification screen to complete your registration.`;
      const html = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #4f6db3; text-align: center;">Verify Your Email Address</h2>
          <p>Hi ${user.name},</p>
          <p>You attempted to login, but your email is not verified yet. Please verify your email using the 6-digit verification code below:</p>
          <div style="text-align: center; margin: 30px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f7fafc; border: 1px dashed #cbd5e0; border-radius: 8px; color: #2d3748;">${otpCode}</span>
          </div>
          <p style="font-size: 12px; color: #a0aec0; text-align: center;">This code will expire in 10 minutes.</p>
        </div>
      `;

      await sendEmail({
        email: user.email,
        subject: 'FinTrack Email Verification Code',
        message,
        html,
      });

      return res.status(403).json({
        success: false,
        message: 'Please verify your email address. A verification code has been sent.',
        data: {
          unverified: true,
          email: user.email,
        },
      });
    }

    const token = generateToken(user._id);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          profilePic: user.profilePic,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
export const logoutUser = async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });

  res.status(200).json({
    success: true,
    message: 'User logged out successfully',
    data: null
  });
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      message: 'User profile retrieved successfully',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        profilePic: user.profilePic,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Update user profile details
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
  const { name, email, otp } = req.body;

  try {
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (email) {
      // Check if email already in use
      if (email !== user.email) {
        // Enforce OTP check
        if (!otp) {
          return res.status(400).json({
            success: false,
            message: 'Verification code (OTP) is required to update email address',
            data: null
          });
        }

        // Check if OTP expired
        if (!user.otpExpire || user.otpExpire < Date.now()) {
          return res.status(400).json({
            success: false,
            message: 'Verification code has expired. Please request a new one.',
            data: null
          });
        }

        // Verify OTP
        const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
        if (user.otp !== hashedOtp) {
          return res.status(400).json({
            success: false,
            message: 'Invalid verification code. Please check and try again.',
            data: null
          });
        }

        const emailInUse = await User.findOne({ email });
        if (emailInUse) {
          return res.status(400).json({
            success: false,
            message: 'Email address already in use by another account',
            data: null
          });
        }
        
        user.email = email;
        user.otp = undefined;
        user.otpExpire = undefined;
      }
    }

    const updatedUser = await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        profilePic: updatedUser.profilePic,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Upload profile picture
// @route   POST /api/auth/upload-avatar
// @access  Private
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an image file',
        data: null
      });
    }

    const avatarUrl = await uploadFile(req.file);

    const user = await User.findById(req.user.id);
    user.profilePic = avatarUrl;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Profile picture uploaded successfully',
      data: {
        profilePic: avatarUrl,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Forgot Password (Send OTP)
// @route   POST /api/auth/forgot-password
// @access  Public
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email }).select('+username');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user registered with this email address',
        data: null
      });
    }

    // Generate 6-digit Reset OTP
    const resetOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash token (user encrypted at rest)
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetOtp)
      .digest('hex');

    // Set expire in 10 minutes
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    const message = `You are receiving this email because a password reset request was initiated for your account. Your password reset verification code is:\n\n${resetOtp}\n\nThis code is valid for 10 minutes only. If you did not request this, please ignore this email.`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f6db3; text-align: center;">FinTrack Password Reset</h2>
        <p>A password reset request was initiated for your account. Please use the 6-digit verification code below to set a new password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f7fafc; border: 1px dashed #cbd5e0; border-radius: 8px; color: #2d3748;">${resetOtp}</span>
        </div>
        <p style="font-size: 12px; color: #a0aec0; text-align: center;">This code will expire in 10 minutes. If you did not make this request, you can safely ignore this email.</p>
      </div>
    `;

    // Audit log using hidden username attribute
    console.log(`[AUDIT] Password reset OTP generated for internal username: ${user.username}`);

    await sendEmail({
      email: user.email,
      subject: 'FinTrack Password Reset Code',
      message,
      html,
    });

    res.status(200).json({
      success: true,
      message: 'Password reset code sent to email successfully',
      data: { email: user.email }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Email could not be sent. Please try again later.',
      data: null
    });
  }
};

// @desc    Reset Password using OTP
// @route   POST /api/auth/reset-password
// @access  Public
export const resetPassword = async (req, res) => {
  const { email, otp, password } = req.body;

  try {
    if (!email || !otp || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email, verification code, and new password',
        data: null
      });
    }

    // Find the user with unexpired token
    const user = await User.findOne({
      email,
      resetPasswordExpire: { $gt: Date.now() },
    }).select('+username');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired password reset request',
        data: null
      });
    }

    // Hash the input OTP
    const hashedResetOtp = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    if (user.resetPasswordToken !== hashedResetOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check and try again.',
        data: null
      });
    }

    // Update password (triggers hashing pre-save hook)
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    // Audit log using hidden username attribute
    console.log(`[AUDIT] Password reset successful for internal username: ${user.username}`);

    res.status(200).json({
      success: true,
      message: 'Password reset completed successfully. You can now login.',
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

// @desc    Change Password (for logged in user)
// @route   PUT /api/auth/change-password
// @access  Private
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword, otp } = req.body;

  try {
    if (!otp) {
      return res.status(400).json({
        success: false,
        message: 'Verification code (OTP) is required to change password',
        data: null
      });
    }

    // Fetch user with password field
    const user = await User.findById(req.user.id).select('+password');

    // Check if OTP expired
    if (!user.otpExpire || user.otpExpire < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new one.',
        data: null
      });
    }

    // Verify OTP
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');
    if (user.otp !== hashedOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check and try again.',
        data: null
      });
    }

    // Check if current password is correct
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect current password',
        data: null
      });
    }

    // Set new password (will be automatically hashed on save)
    user.password = newPassword;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully',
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

// @desc    Delete user account
// @route   DELETE /api/auth/delete-account
// @access  Private
export const deleteAccount = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user.id);
    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true,
    });
    res.status(200).json({
      success: true,
      message: 'User account deleted successfully',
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

// @desc    Verify email address using OTP
// @route   POST /api/auth/verify-email
// @access  Public
export const verifyEmail = async (req, res) => {
  const { email, otp } = req.body;

  try {
    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and verification code',
        data: null
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user registered with this email address',
        data: null
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email address is already verified',
        data: null
      });
    }

    // Check if OTP expired
    if (user.otpExpire < Date.now()) {
      return res.status(400).json({
        success: false,
        message: 'Verification code has expired. Please request a new one.',
        data: null
      });
    }

    // Hash incoming OTP to check match
    const hashedOtp = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    if (user.otp !== hashedOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid verification code. Please check and try again.',
        data: null
      });
    }

    // Update user verification status
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpire = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    res.status(200).json({
      success: true,
      message: 'Email verified successfully! You are now logged in.',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          profilePic: user.profilePic,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
      data: null
    });
  }
};

// @desc    Resend email verification OTP
// @route   POST /api/auth/resend-otp
// @access  Public
export const resendOTP = async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email address',
        data: null
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'No user registered with this email address',
        data: null
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: 'Email address is already verified',
        data: null
      });
    }

    // Generate new 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash OTP using crypto
    const hashedOtp = crypto
      .createHash('sha256')
      .update(otpCode)
      .digest('hex');

    user.otp = hashedOtp;
    user.otpExpire = Date.now() + 10 * 60 * 1000; // Valid for 10 minutes
    await user.save();

    // Send email with OTP code
    const message = `Your email verification code is: ${otpCode}\n\nThis OTP is valid for 10 minutes. Please enter this code on the verification screen to complete your registration.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f6db3; text-align: center;">Verify Your Email Address</h2>
        <p>Hi ${user.name},</p>
        <p>Here is your new 6-digit email verification code:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f7fafc; border: 1px dashed #cbd5e0; border-radius: 8px; color: #2d3748;">${otpCode}</span>
        </div>
        <p style="font-size: 12px; color: #a0aec0; text-align: center;">This code will expire in 10 minutes.</p>
      </div>
    `;

    await sendEmail({
      email: user.email,
      subject: 'FinTrack Email Verification Code',
      message,
      html,
    });

    res.status(200).json({
      success: true,
      message: 'New verification code sent successfully.',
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

// @desc    Send security OTP to logged-in user for sensitive updates
// @route   POST /api/auth/send-security-otp
// @access  Private
export const sendSecurityOTP = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
        data: null
      });
    }

    // Generate 6-digit code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Hash it
    const hashedOtp = crypto
      .createHash('sha256')
      .update(otpCode)
      .digest('hex');

    user.otp = hashedOtp;
    user.otpExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save();

    // Send email to current email address
    const message = `A security verification code was requested for your account updates. Your 6-digit confirmation code is: ${otpCode}\n\nThis code is valid for 10 minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="color: #4f6db3; text-align: center;">Security Verification Code</h2>
        <p>Hi ${user.name},</p>
        <p>You requested a confirmation code to update your account details. Please use the following 6-digit code to authorize this action:</p>
        <div style="text-align: center; margin: 30px 0;">
          <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; padding: 12px 24px; background-color: #f7fafc; border: 1px dashed #cbd5e0; border-radius: 8px; color: #2d3748;">${otpCode}</span>
        </div>
        <p style="font-size: 12px; color: #a0aec0; text-align: center;">This code will expire in 10 minutes. If you did not make this request, please contact support immediately.</p>
      </div>
    `;

    console.log(`[SECURITY OTP] Verification code generated and sent to user: ${user.email}`);

    await sendEmail({
      email: user.email,
      subject: 'FinTrack Security Verification Code',
      message,
      html
    });

    res.status(200).json({
      success: true,
      message: 'Security verification code sent to your email address.',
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
