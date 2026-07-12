import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Validate token on boot
  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data && res.data.success) {
            setUser(res.data.data);
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }
        } catch (error) {
          console.error('Boot verification failed:', error.message);
          localStorage.removeItem('token');
          localStorage.removeItem('user');
        }
      }
      setLoading(false);
    };
    loadUser();
  }, []);

  // Login handler
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data && res.data.success) {
        const { token, user: userData } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        toast.success(res.data.message || 'Login successful!');
        return { success: true };
      }
    } catch (error) {
      const isUnverified = error.response?.status === 403 && error.response?.data?.data?.unverified;
      const msg = error.response?.data?.message || 'Login failed. Please check credentials.';
      
      if (isUnverified) {
        toast.error(msg, { duration: 5000 });
        return { success: false, unverified: true, email: error.response?.data?.data?.email };
      }

      toast.error(msg);
      throw error;
    }
  };

  // Register handler
  const register = async (name, email, password) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      if (res.data && res.data.success) {
        toast.success(res.data.message || 'Verification code sent to your email!');
        return { success: true, email: res.data.data.email };
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed.';
      toast.error(msg);
      throw error;
    }
  };

  // Verify Email handler
  const verifyEmail = async (email, otp) => {
    try {
      const res = await api.post('/auth/verify-email', { email, otp });
      if (res.data && res.data.success) {
        const { token, user: userData } = res.data.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        toast.success(res.data.message || 'Email verified successfully!');
        return true;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Email verification failed.';
      toast.error(msg);
      throw error;
    }
  };

  // Resend OTP handler
  const resendOTP = async (email) => {
    try {
      const res = await api.post('/auth/resend-otp', { email });
      if (res.data && res.data.success) {
        toast.success(res.data.message || 'New verification code sent!');
        return true;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to resend code.';
      toast.error(msg);
      throw error;
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.warn('Backend logout call warning:', error.message);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      toast.success('Logged out successfully.');
    }
  };

  // Update profile details handler
  const updateProfile = async (name, email, otp) => {
    try {
      const res = await api.put('/auth/profile', { name, email, otp });
      if (res.data && res.data.success) {
        const updatedUser = res.data.data;
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        toast.success(res.data.message || 'Profile updated successfully!');
        return true;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Profile update failed.';
      toast.error(msg);
      throw error;
    }
  };

  // Update avatar handler
  const updateAvatar = async (file) => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await api.post('/auth/upload-avatar', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      if (res.data && res.data.success) {
        const profilePicUrl = res.data.data.profilePic;
        const updatedUser = { ...user, profilePic: profilePicUrl };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
        toast.success(res.data.message || 'Profile picture updated successfully!');
        return profilePicUrl;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Avatar upload failed.';
      toast.error(msg);
      throw error;
    }
  };

  // Change password handler
  const changePassword = async (currentPassword, newPassword, otp) => {
    try {
      const res = await api.put('/auth/change-password', { currentPassword, newPassword, otp });
      if (res.data && res.data.success) {
        toast.success(res.data.message || 'Password changed successfully!');
        return true;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Password change failed.';
      toast.error(msg);
      throw error;
    }
  };

  // Delete account handler
  const deleteAccount = async () => {
    try {
      const res = await api.delete('/auth/delete-account');
      if (res.data && res.data.success) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        toast.success('Your account has been deleted.');
        return true;
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to delete account.';
      toast.error(msg);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, resendOTP, logout, updateProfile, updateAvatar, changePassword, deleteAccount }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
