import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Lock, 
  Trash2, 
  Loader2, 
  Mail, 
  ShieldAlert,
  Sparkles,
  KeyRound,
  ShieldCheck,
  Calendar,
  DollarSign,
  Award
} from 'lucide-react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';

// Realistic SVG Table Lamp Icon (larger version for settings)
const TableLampIcon = ({ theme, isGlow }) => {
  const isOn = theme === 'light' || isGlow;
  return (
    <svg width="64" height="64" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="overflow-visible select-none">
      {/* Light beam glow filter definition */}
      {isOn && (
        <defs>
          <radialGradient id="settingsLampGlow" cx="20" cy="18" r="18" fx="20" fy="18">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.5" />
            <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}

      {/* Light Cone beam shine */}
      {isOn && (
        <path 
          d="M14 16 L26 16 L35 33 L5 33 Z" 
          fill="url(#settingsLampGlow)" 
          className="transition-opacity duration-300 pointer-events-none"
        />
      )}

      {/* Lamp Neck/Stand */}
      <path 
        d="M20 22 V33" 
        stroke={isOn ? '#d97706' : '#475569'} 
        strokeWidth="2" 
        strokeLinecap="round" 
      />

      {/* Lamp Base */}
      <path 
        d="M14 33 H26" 
        stroke={isOn ? '#b45309' : '#334155'} 
        strokeWidth="3" 
        strokeLinecap="round" 
      />

      {/* Light Bulb */}
      <circle 
        cx="20" 
        cy="18.5" 
        r="2.5" 
        fill={isOn ? '#f59e0b' : '#64748b'} 
        style={{ filter: isOn ? 'drop-shadow(0 0 6px #fbbf24)' : 'none' }}
      />

      {/* Lamp Shade */}
      <path 
        d="M12 16 L28 16 L24 8 H16 Z" 
        fill={isOn ? '#fef3c7' : '#1e293b'} 
        stroke={isOn ? '#d97706' : '#334155'} 
        strokeWidth="1.5"
        strokeLinejoin="round" 
      />
    </svg>
  );
};

const Settings = () => {
  const { user, updateProfile, changePassword, deleteAccount } = useAuth();
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // OTP Request states
  const [profileOtpSent, setProfileOtpSent] = useState(false);
  const [profileOtpLoading, setProfileOtpLoading] = useState(false);

  const [passwordOtpSent, setPasswordOtpSent] = useState(false);
  const [passwordOtpLoading, setPasswordOtpLoading] = useState(false);

  // Cinematic theme transition states
  const [transitionState, setTransitionState] = useState({
    active: false,
    direction: 'on',
    x: 0,
    y: 0
  });

  const lampRef = useRef(null);
  const cordControls = useAnimation();

  // Form setups
  const { register: profileRegister, handleSubmit: handleProfileSubmit, formState: { errors: profileErrors }, reset: resetProfile, watch: watchProfile } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      otp: ''
    }
  });

  const watchEmail = watchProfile('email');
  const emailChanged = watchEmail && watchEmail !== user?.email;

  const { register: passwordRegister, handleSubmit: handlePasswordSubmit, formState: { errors: passwordErrors }, reset: resetPassword, watch: watchPassword } = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
      otp: ''
    }
  });

  const watchNewPassword = watchPassword('newPassword');

  // Reset forms on user state reload
  useEffect(() => {
    if (user) {
      resetProfile({
        name: user.name,
        email: user.email,
        otp: ''
      });
    }
  }, [user, resetProfile]);

  // Theme Syncing (Fires when theme changes)
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Interactive pull-cord theme toggler
  const handlePullCord = () => {
    if (transitionState.active) return;

    const rect = lampRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const nextDirection = theme === 'dark' ? 'on' : 'off';

    cordControls.start({
      y: [0, 8, 0],
      rotate: [0, -20, 16, -12, 8, -4, 2, 0],
      transition: { duration: 1.4, ease: "easeOut" }
    });

    setTransitionState({
      active: true,
      direction: nextDirection,
      x,
      y
    });

    const midPointDelay = nextDirection === 'on' ? 800 : 900;
    setTimeout(() => {
      setTheme(nextDirection === 'on' ? 'light' : 'dark');
    }, midPointDelay);
  };

  // Request Update Details OTP
  const requestProfileOTP = async () => {
    setProfileOtpLoading(true);
    try {
      const res = await api.post('/auth/send-security-otp');
      if (res.data && res.data.success) {
        setProfileOtpSent(true);
        toast.success('Security verification code sent to your email!');
        toast('Local Testing Tip: Check your server console for the 6-digit OTP code.', {
          icon: '📝',
          duration: 6000
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send security code.');
    } finally {
      setProfileOtpLoading(false);
    }
  };

  // Request Change Password OTP
  const requestPasswordOTP = async () => {
    setPasswordOtpLoading(true);
    try {
      const res = await api.post('/auth/send-security-otp');
      if (res.data && res.data.success) {
        setPasswordOtpSent(true);
        toast.success('Security verification code sent to your email!');
        toast('Local Testing Tip: Check your server console for the 6-digit OTP code.', {
          icon: '📝',
          duration: 6000
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send security code.');
    } finally {
      setPasswordOtpLoading(false);
    }
  };

  // Profile Details update
  const onProfileSubmit = async (data) => {
    setProfileLoading(true);
    try {
      const success = await updateProfile(data.name, data.email, data.otp);
      if (success) {
        setProfileOtpSent(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProfileLoading(false);
    }
  };

  // Password update
  const onPasswordSubmit = async (data) => {
    setPasswordLoading(true);
    try {
      const success = await changePassword(data.currentPassword, data.newPassword, data.otp);
      if (success) {
        resetPassword();
        setPasswordOtpSent(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('WARNING: Deleting your account will remove all your data permanently! Are you absolutely sure?')) {
      return;
    }
    try {
      await deleteAccount();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Title Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-dark-100">Settings</h1>
        <p className="text-xs text-slate-400 dark:text-dark-500 mt-1">Configure profile details, theme visual style, and security updates</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Card: Avatar & Theme Preferences */}
        <div className="space-y-6">
          
          {/* Avatar Profile Badge (Static Initials Display) */}
          <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm flex flex-col items-center">
            <h3 className="text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-4 self-start">Profile Avatar</h3>
            
            <div className="relative">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white flex items-center justify-center font-bold text-3xl shadow-md shadow-brand-500/10">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
            </div>
            
            <div className="mt-4 text-center">
              <h4 className="text-sm font-bold text-slate-800 dark:text-dark-100">{user?.name}</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">{user?.email}</p>
            </div>
          </div>

          {/* Interactive Table Lamp Theme Card */}
          <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm flex flex-col items-center relative overflow-hidden">
            <h3 className="text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-4 self-start">Visual Theme</h3>
            
            {/* Interactive Lamp Box */}
            <div 
              className="relative w-36 h-36 border border-dashed border-slate-200 dark:border-dark-800 rounded-3xl flex items-center justify-center bg-slate-50/50 dark:bg-dark-950/20 hover:border-brand-500/50 cursor-pointer transition-colors"
              ref={lampRef}
              onClick={handlePullCord}
            >
              {/* Lamp Icon */}
              <div className="pointer-events-none z-10">
                <TableLampIcon theme={theme} isGlow={transitionState.active && transitionState.direction === 'on'} />
              </div>

              {/* Cord pulls overlay */}
              <div className="absolute inset-0 pointer-events-none">
                <svg width="144" height="144" viewBox="0 0 144 144" className="overflow-visible">
                  <motion.g
                    style={{ transformOrigin: "82px 70px" }}
                    animate={cordControls}
                    whileHover={{ rotate: [-3, 3, -1, 1, 0], transition: { duration: 0.6 } }}
                    className="pointer-events-auto cursor-pointer"
                  >
                    {/* Pull Chain String */}
                    <line 
                      x1="82" 
                      y1="70" 
                      x2="82" 
                      y2="92" 
                      stroke={theme === 'light' ? '#78350f' : '#64748b'} 
                      strokeWidth="1.8" 
                    />
                    {/* Pull Handle */}
                    <circle 
                      cx="82" 
                      cy="92" 
                      r="3" 
                      fill={theme === 'light' ? '#d97706' : '#475569'} 
                      stroke={theme === 'light' ? '#b45309' : '#334155'}
                      strokeWidth="0.5"
                    />
                    {/* click area help */}
                    <circle 
                      cx="82" 
                      cy="92" 
                      r="10" 
                      fill="transparent" 
                    />
                  </motion.g>
                </svg>
              </div>
            </div>
            
            <p className="text-[10px] text-slate-400 dark:text-dark-500 font-bold uppercase tracking-wider mt-4">
              Pull cord to switch theme ({theme === 'light' ? 'Light' : 'Dark'})
            </p>
          </div>

        </div>

        {/* Right Section: Forms for updates */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Profile details form */}
          <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <User size={16} />
              <span>Account Information</span>
            </h3>

            <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-4 text-xs text-left">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                    {...profileRegister('name', { required: 'Name is required' })}
                  />
                  {profileErrors.name && (
                    <span className="text-rose-500 text-[10px] mt-1 block">{profileErrors.name.message}</span>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                    {...profileRegister('email', { 
                      required: 'Email is required',
                      pattern: { value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*\.\w{2,3}$/, message: 'Invalid email format' }
                    })}
                  />
                  {profileErrors.email && (
                    <span className="text-rose-500 text-[10px] mt-1 block">{profileErrors.email.message}</span>
                  )}
                </div>
              </div>

              {/* Secure OTP Fields for Email update */}
              {emailChanged && (
                <div className="p-4 bg-slate-50 dark:bg-dark-950 border border-slate-100 dark:border-dark-850 rounded-2xl space-y-3 animate-in fade-in slide-in-from-top-4 duration-200">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                    <div>
                      <p className="font-bold text-slate-700 dark:text-dark-200 flex items-center gap-1.5">
                        <KeyRound size={14} className="text-brand-500" />
                        Authorize Email Change
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Changing your email is a secure operation. Please request a verification code.</p>
                    </div>
                    <button
                      type="button"
                      disabled={profileOtpLoading}
                      onClick={requestProfileOTP}
                      className="px-3 py-2 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950 dark:hover:bg-brand-900 text-brand-600 dark:text-brand-400 font-bold rounded-xl text-[10px] transition-colors self-start shrink-0"
                    >
                      {profileOtpLoading ? 'Sending...' : profileOtpSent ? 'Resend Code' : 'Request Code'}
                    </button>
                  </div>

                  {profileOtpSent && (
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">6-Digit Verification Code</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                          <ShieldCheck size={14} />
                        </span>
                        <input
                          type="text"
                          maxLength="6"
                          placeholder="123456"
                          className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 outline-none focus:border-brand-500 text-center tracking-[0.25em] font-bold"
                          {...profileRegister('otp', { 
                            required: 'Verification code is required to change email',
                            pattern: { value: /^[0-9]{6}$/, message: 'Must be 6 numeric digits' }
                          })}
                        />
                      </div>
                      {profileErrors.otp && (
                        <span className="text-rose-500 text-[10px] mt-1 block tracking-normal">{profileErrors.otp.message}</span>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={profileLoading || (emailChanged && !profileOtpSent)}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/10 flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
              >
                {profileLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                <span>Save Changes</span>
              </button>
            </form>
          </div>

          {/* Password updating form */}
          <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm">
            <h3 className="text-xs font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Lock size={16} />
              <span>Change Password</span>
            </h3>

            <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4 text-xs text-left">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                    {...passwordRegister('currentPassword', { required: 'Current password is required' })}
                  />
                  {passwordErrors.currentPassword && (
                    <span className="text-rose-500 text-[10px] mt-1 block">{passwordErrors.currentPassword.message}</span>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">New Password</label>
                  <input
                    type="password"
                    placeholder="Min 6 characters"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                    {...passwordRegister('newPassword', { 
                      required: 'New password is required',
                      minLength: { value: 6, message: 'Must be 6+ characters' }
                    })}
                  />
                  {passwordErrors.newPassword && (
                    <span className="text-rose-500 text-[10px] mt-1 block">{passwordErrors.newPassword.message}</span>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                    {...passwordRegister('confirmNewPassword', { 
                      required: 'Confirm password is required',
                      validate: value => value === watchNewPassword || 'Passwords do not match'
                    })}
                  />
                  {passwordErrors.confirmNewPassword && (
                    <span className="text-rose-500 text-[10px] mt-1 block">{passwordErrors.confirmNewPassword.message}</span>
                  )}
                </div>
              </div>

              {/* Secure OTP Fields for Password change */}
              <div className="p-4 bg-slate-50 dark:bg-dark-950 border border-slate-100 dark:border-dark-850 rounded-2xl space-y-3">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <p className="font-bold text-slate-700 dark:text-dark-200 flex items-center gap-1.5">
                      <KeyRound size={14} className="text-brand-500" />
                      Authorize Password Change
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Please request a security verification code to authorize password change.</p>
                  </div>
                  <button
                    type="button"
                    disabled={passwordOtpLoading}
                    onClick={requestPasswordOTP}
                    className="px-3 py-2 bg-brand-50 hover:bg-brand-100 dark:bg-brand-950 dark:hover:bg-brand-900 text-brand-600 dark:text-brand-400 font-bold rounded-xl text-[10px] transition-colors self-start shrink-0"
                  >
                    {passwordOtpLoading ? 'Sending...' : passwordOtpSent ? 'Resend Code' : 'Request Code'}
                  </button>
                </div>

                {passwordOtpSent && (
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">6-Digit Verification Code</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                        <ShieldCheck size={14} />
                      </span>
                      <input
                        type="text"
                        maxLength="6"
                        placeholder="123456"
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-center tracking-[0.25em] font-bold outline-none"
                        {...passwordRegister('otp', { 
                          required: 'Verification code is required to change password',
                          pattern: { value: /^[0-9]{6}$/, message: 'Must be 6 numeric digits' }
                        })}
                      />
                    </div>
                    {passwordErrors.otp && (
                      <span className="text-rose-500 text-[10px] mt-1 block tracking-normal">{passwordErrors.otp.message}</span>
                    )}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={passwordLoading || !passwordOtpSent}
                className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/10 flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
              >
                {passwordLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                <span>Change Password</span>
              </button>
            </form>
          </div>

          {/* Delete account panel */}
          <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-rose-900/20 rounded-3xl p-6 shadow-sm relative overflow-hidden">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-955/25 text-rose-500">
                <ShieldAlert size={24} />
              </div>
              <div className="space-y-2 text-left">
                <h3 className="text-sm font-bold text-slate-800 dark:text-dark-100">Danger Zone</h3>
                <p className="text-xs text-slate-500 dark:text-dark-400 leading-relaxed">
                  Deleting your account is permanent. All transactions ledger, category configurations, budgets bounds, savings goals, and scheduled bills will be wiped from our database.
                </p>
                
                {showDeleteConfirm ? (
                  <div className="pt-2 flex items-center gap-3">
                    <button
                      onClick={handleDeleteAccount}
                      className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs shadow-sm transition-all"
                    >
                      Permanently Wipe My Account
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-800 dark:hover:bg-dark-750 text-slate-700 dark:text-dark-250 font-bold rounded-xl text-xs transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-955/20 text-rose-600 dark:text-rose-455 font-bold rounded-xl text-xs transition-all mt-1"
                  >
                    Delete My Account
                  </button>
                )}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Cinematic Lighting Transition Full-Screen Masks */}
      <AnimatePresence>
        {transitionState.active && (
          transitionState.direction === 'on' ? (
            // Light ON: Radial spread expanding from settings lamp coordinates
            <motion.div
              key="settings-light-transition-mask"
              initial={{ clipPath: `circle(0% at ${transitionState.x}px ${transitionState.y}px)` }}
              animate={{ clipPath: `circle(150% at ${transitionState.x}px ${transitionState.y}px)` }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
              onAnimationComplete={() => setTransitionState(prev => ({ ...prev, active: false }))}
              className="fixed inset-0 z-[9999] bg-white pointer-events-none"
            />
          ) : (
            // Light OFF: Darkness rising from the bottom upwards
            <motion.div
              key="settings-dark-transition-mask"
              initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
              onAnimationComplete={() => setTransitionState(prev => ({ ...prev, active: false }))}
              className="fixed inset-0 z-[9999] bg-slate-950 pointer-events-none"
            />
          )
        )}
      </AnimatePresence>

    </div>
  );
};

export default Settings;
