import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import { Wallet, Loader2, ArrowLeft, Lock, Eye, EyeOff, ShieldCheck, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      email: location.state?.email || '',
      otp: '',
      password: '',
      confirmPassword: ''
    }
  });

  const watchPassword = watch('password');

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const res = await api.post('/auth/reset-password', {
        email: data.email,
        otp: data.otp,
        password: data.password
      });
      if (res.data && res.data.success) {
        toast.success(res.data.message || 'Password updated successfully!');
        navigate('/login');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid verification code or expired request.';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-950 px-4 py-12 transition-colors duration-300">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl p-8 relative z-10">
        
        {/* Logo Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-md shadow-brand-500/10 mb-4">
            <Wallet size={24} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-dark-100">Set New Password</h2>
          <p className="text-sm text-slate-400 dark:text-dark-500 mt-1 text-center">
            Verify the 6-digit code sent to your email and update password
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Email address */}
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                placeholder="you@example.com"
                className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none bg-transparent transition-all duration-200 ${
                  errors.email 
                    ? 'border-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 dark:border-dark-800 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15'
                }`}
                {...register('email', { 
                  required: 'Email address is required',
                  pattern: {
                    value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*\.\w{2,3}$/,
                    message: 'Please enter a valid email address'
                  }
                })}
              />
            </div>
            {errors.email && (
              <span className="text-xs text-rose-500 mt-1 block">{errors.email.message}</span>
            )}
          </div>

          {/* Reset OTP Code */}
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-2">Verification Code (6-digit OTP)</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <ShieldCheck size={18} />
              </span>
              <input
                type="text"
                maxLength="6"
                placeholder="123456"
                className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none bg-transparent tracking-[0.25em] font-bold text-center transition-all duration-200 ${
                  errors.otp 
                    ? 'border-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 dark:border-dark-800 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15'
                }`}
                {...register('otp', { 
                  required: 'Verification code is required',
                  pattern: { value: /^[0-9]{6}$/, message: 'Must be exactly 6 numeric digits' }
                })}
              />
            </div>
            {errors.otp && (
              <span className="text-xs text-rose-500 mt-1 block tracking-normal">{errors.otp.message}</span>
            )}
          </div>

          {/* New Password input */}
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-2">New Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Min 6 characters"
                className={`w-full pl-10 pr-10 py-3 rounded-xl border outline-none bg-transparent transition-all duration-200 ${
                  errors.password 
                    ? 'border-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 dark:border-dark-800 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15'
                }`}
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <span className="text-xs text-rose-500 mt-1 block">{errors.password.message}</span>
            )}
          </div>

          {/* Confirm Password input */}
          <div>
            <label className="block text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-2">Confirm New Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm password"
                className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none bg-transparent transition-all duration-200 ${
                  errors.confirmPassword 
                    ? 'border-rose-500 focus:border-rose-500' 
                    : 'border-slate-200 dark:border-dark-800 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15'
                }`}
                {...register('confirmPassword', { 
                  required: 'Confirm password is required',
                  validate: (value) => value === watchPassword || 'Passwords do not match'
                })}
              />
            </div>
            {errors.confirmPassword && (
              <span className="text-xs text-rose-500 mt-1 block">{errors.confirmPassword.message}</span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-md shadow-brand-600/10 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Saving Password...</span>
              </>
            ) : (
              <span>Reset Password</span>
            )}
          </button>

          {/* Go back */}
          <Link 
            to="/login"
            className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:text-dark-400 dark:hover:text-dark-200 font-semibold hover:underline pt-2"
          >
            <ArrowLeft size={16} />
            <span>Back to Login</span>
          </Link>
        </form>

      </div>
    </div>
  );
};

export default ResetPassword;
