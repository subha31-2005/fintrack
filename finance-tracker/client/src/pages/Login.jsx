import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { Wallet, Loader2, Eye, EyeOff, Lock, Mail } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const res = await login(data.email, data.password);
      if (res?.success) {
        navigate('/dashboard');
      } else if (res?.unverified) {
        navigate('/verify-email', { state: { email: res.email } });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const injectDemoCredentials = () => {
    setValue('email', 'demo@fintrack.com');
    setValue('password', 'demo123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-950 px-4 py-12 transition-colors duration-300">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl p-8 relative z-10">
        
        {/* Brand/Logo Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-md shadow-brand-500/10 mb-4">
            <Wallet size={24} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-dark-100">Welcome Back</h2>
          <p className="text-sm text-slate-400 dark:text-dark-500 mt-1.5">Sign in to manage your finances</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Email input */}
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
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10' 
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

          {/* Password input */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Password</label>
              <Link 
                to="/forgot-password" 
                className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock size={18} />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={`w-full pl-10 pr-10 py-3 rounded-xl border outline-none bg-transparent transition-all duration-200 ${
                  errors.password 
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/10' 
                    : 'border-slate-200 dark:border-dark-800 focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15'
                }`}
                {...register('password', { 
                  required: 'Password is required'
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

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-md shadow-brand-600/10 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Demo Credentials Injector */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-dark-800/80 text-center">
          <button
            type="button"
            onClick={injectDemoCredentials}
            className="text-xs font-semibold text-slate-500 hover:text-brand-500 dark:text-dark-400 dark:hover:text-brand-400 border border-slate-200 dark:border-dark-800 px-3 py-1.5 rounded-lg hover:border-brand-500 transition-colors"
          >
            Use Demo Credentials
          </button>
        </div>

        {/* Footer Toggle */}
        <p className="text-center text-xs text-slate-400 dark:text-dark-500 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-600 dark:text-brand-400 font-semibold hover:underline">
            Register Now
          </Link>
        </p>

      </div>
    </div>
  );
};

export default Login;
