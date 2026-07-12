import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { Wallet, Loader2, ArrowLeft, ShieldCheck, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

const VerifyEmail = () => {
  const { verifyEmail, resendOTP } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);
  
  // OTP individual inputs state
  const [otpVal, setOtpVal] = useState(['', '', '', '', '', '']);
  const inputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null)
  ];

  // Countdown timer for resend
  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  // Handle key input inside OTP boxes
  const handleChange = (index, val) => {
    if (isNaN(val)) return; // Only allow numbers
    
    const newOtp = [...otpVal];
    newOtp[index] = val.substring(val.length - 1); // Only store last digit
    setOtpVal(newOtp);

    // Auto-focus next input
    if (val && index < 5) {
      inputRefs[index + 1].current.focus();
    }
  };

  // Handle backspace back-tabbing
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpVal[index] && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    if (pastedData.length === 6 && !isNaN(pastedData)) {
      const newOtp = pastedData.split('');
      setOtpVal(newOtp);
      inputRefs[5].current.focus();
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error('Please enter your email address first.');
      return;
    }
    setResending(true);
    try {
      await resendOTP(email);
      setTimer(60);
      toast('Local Testing Tip: Check your server console for the new code.', {
        icon: '📝',
        duration: 5000
      });
    } catch (err) {
      console.error(err);
    } finally {
      setResending(false);
    }
  };

  const handleSubmitOTP = async (e) => {
    e.preventDefault();
    const fullOtp = otpVal.join('');
    
    if (fullOtp.length < 6) {
      toast.error('Please enter the complete 6-digit verification code.');
      return;
    }

    if (!email) {
      toast.error('Email address is missing.');
      return;
    }

    setSubmitting(true);
    try {
      const success = await verifyEmail(email, fullOtp);
      if (success) {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-dark-950 px-4 py-12 transition-colors duration-300">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[350px] h-[350px] bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl p-8 relative z-10">
        
        {/* Brand Header */}
        <div className="flex flex-col items-center mb-6">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-md shadow-brand-500/10 mb-4">
            <Wallet size={24} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-dark-100">Verify Email</h2>
          <p className="text-sm text-slate-400 dark:text-dark-500 mt-1 text-center">
            A verification code has been dispatched to:
          </p>
        </div>

        {/* Email Editing Field */}
        <div className="mb-6">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="enter your email address"
            className="w-full px-4 py-2 text-center rounded-xl border border-slate-100 dark:border-dark-800 bg-slate-50/50 dark:bg-dark-950/50 outline-none focus:border-brand-500 text-sm font-semibold text-slate-600 dark:text-dark-300"
          />
        </div>

        <form onSubmit={handleSubmitOTP} className="space-y-6">
          {/* OTP digit boxes */}
          <div className="flex justify-between gap-2" onPaste={handlePaste}>
            {otpVal.map((digit, i) => (
              <input
                key={i}
                type="text"
                maxLength="1"
                ref={inputRefs[i]}
                value={digit}
                onChange={(e) => handleChange(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(i, e)}
                className="w-12 h-14 text-center text-xl font-extrabold border border-slate-200 dark:border-dark-800 rounded-xl bg-transparent focus:border-brand-500 dark:focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15 outline-none transition-all"
              />
            ))}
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
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <ShieldCheck size={18} />
                <span>Verify Code</span>
              </>
            )}
          </button>

          {/* Timer and Resend Controls */}
          <div className="flex flex-col items-center gap-2 pt-2">
            {timer > 0 ? (
              <p className="text-xs text-slate-400 dark:text-dark-500 font-medium">
                Resend code in <span className="text-brand-500 font-bold">{timer}s</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="flex items-center gap-2 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline disabled:opacity-50"
              >
                {resending ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
                <span>Resend Code</span>
              </button>
            )}
          </div>

          {/* Back link */}
          <Link 
            to="/login"
            className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:text-dark-400 dark:hover:text-dark-200 font-semibold hover:underline"
          >
            <ArrowLeft size={16} />
            <span>Back to Login</span>
          </Link>
        </form>

      </div>
    </div>
  );
};

export default VerifyEmail;
