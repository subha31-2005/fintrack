import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  ShieldCheck, 
  Sparkles, 
  Wallet, 
  BarChart3, 
  BellRing, 
  Target, 
  Layers, 
  ArrowRight,
  Sun,
  Moon,
  Globe,
  PiggyBank
} from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  const services = [
    {
      icon: Wallet,
      title: 'Expense & Income Tracking',
      desc: 'Log transactions, specify payment methods, and organize your cash flow with custom notes.',
      color: 'from-blue-500 to-indigo-500'
    },
    {
      icon: Layers,
      title: 'Smart Category Budgets',
      desc: 'Set custom thresholds for food, rent, shopping, and get notified instantly before you overspend.',
      color: 'from-emerald-500 to-teal-500'
    },
    {
      icon: Target,
      title: 'Savings Goals Tracker',
      desc: 'Create savings targets with customized deadlines, track progress bars, and celebrate completions.',
      color: 'from-rose-500 to-pink-500'
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics Reports',
      desc: 'Generate interactive Pie, Bar, and Line charts by date to analyze your long-term spending patterns.',
      color: 'from-amber-500 to-orange-500'
    },
    {
      icon: BellRing,
      title: 'Smart Bill Reminders',
      desc: 'Schedule recurring or one-time bill notifications to prevent late fees and maintain financial health.',
      color: 'from-violet-500 to-purple-500'
    },
    {
      icon: PiggyBank,
      title: 'CSV & PDF Data Export',
      desc: 'Download your financial reports as CSV, Excel, or PDF sheets for professional accounting in one click.',
      color: 'from-sky-500 to-cyan-500'
    }
  ];

  const whyChooseUs = [
    {
      icon: ShieldCheck,
      title: 'Bank-Grade Security',
      desc: 'Your data is secured with JWT tokens, HTTP-Only cookies, and strict bcrypt password hashing.'
    },
    {
      icon: Sparkles,
      title: 'Premium UX Design',
      desc: 'Experience a smooth glassmorphism design with responsiveness, dark mode, and elegant animations.'
    },
    {
      icon: TrendingUp,
      title: 'Insightful Decisions',
      desc: 'Unveil hidden spending habits with automated calculations and visual monthly breakdowns.'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-dark-950 text-slate-800 dark:text-dark-100 transition-colors duration-300">
      
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/70 dark:bg-dark-950/70 backdrop-blur-md border-b border-slate-100 dark:border-dark-900">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-md">
              <Wallet size={20} />
            </div>
            <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-brand-400 dark:from-brand-400 dark:to-brand-200">
              FinTrack
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-dark-300 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Login
            </button>
            <button 
              onClick={() => navigate('/register')}
              className="px-4 py-2 text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-md shadow-brand-500/20 transition-all hover:scale-105"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-24 md:pt-28 md:pb-32">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[250px] h-[250px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/40 border border-brand-100 dark:border-brand-900/60 mb-6"
          >
            <Sparkles size={14} className="text-brand-500" />
            <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">Modern Wealth Management Platform</span>
          </motion.div>

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight"
          >
            Master Your Money. <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-600 via-brand-500 to-indigo-500 dark:from-brand-400 dark:via-brand-300 dark:to-indigo-400">
              Build Your Financial Future.
            </span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-base sm:text-lg text-slate-500 dark:text-dark-400 max-w-2xl mx-auto mt-6"
          >
            Track daily expenses, create smart budgets, schedule bill reminders, and watch your savings grow with real-time charts. All in one secure, premium workspace.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-10"
          >
            <button 
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto px-8 py-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-lg shadow-brand-500/20 flex items-center justify-center gap-2 group transition-all"
            >
              <span>Get Started Free</span>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-dark-900 border border-slate-200 dark:border-dark-800 text-slate-700 dark:text-dark-200 font-semibold rounded-2xl hover:bg-slate-50 dark:hover:bg-dark-800/50 transition-colors"
            >
              Explore Dashboard Demo
            </button>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-slate-100 dark:border-dark-900 bg-white/40 dark:bg-dark-900/20 backdrop-blur-sm py-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '$150M+', label: 'Volume Tracked' },
            { value: '250K+', label: 'Registered Accounts' },
            { value: '99.99%', label: 'Platform Uptime' },
            { value: '4.9/5', label: 'User Satisfaction' }
          ].map((stat, i) => (
            <div key={i}>
              <p className="text-3xl font-extrabold text-brand-600 dark:text-brand-400">{stat.value}</p>
              <p className="text-xs text-slate-400 dark:text-dark-500 font-medium uppercase tracking-wider mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services Section (What We Provide) */}
      <section className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold">Complete Suite of Financial Services</h2>
          <p className="text-slate-500 dark:text-dark-400 mt-4">
            Everything you need to handle accounts, keep budgets on track, structure goals, and audit your finances.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {services.map((svc, i) => {
            const Icon = svc.icon;
            return (
              <div 
                key={i} 
                className="p-8 rounded-3xl border border-slate-100 dark:border-dark-900 bg-white dark:bg-dark-900/50 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col items-start"
              >
                <div className={`p-3 rounded-2xl bg-gradient-to-tr ${svc.color} text-white mb-6 shadow-md`}>
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-bold text-slate-800 dark:text-dark-100">{svc.title}</h3>
                <p className="text-sm text-slate-400 dark:text-dark-400 mt-3 leading-relaxed">{svc.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-slate-100/50 dark:bg-dark-900/20 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold">Why Choose FinTrack?</h2>
            <p className="text-slate-500 dark:text-dark-400 mt-4">
              We focus on speed, design simplicity, and ironclad server security to give you an premium experience.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {whyChooseUs.map((wcu, i) => {
              const Icon = wcu.icon;
              return (
                <div 
                  key={i} 
                  className="p-8 rounded-3xl border border-white dark:border-dark-800 bg-white/70 dark:bg-dark-900/30 backdrop-blur-sm text-center flex flex-col items-center"
                >
                  <div className="p-3 rounded-2xl bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 mb-6">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-dark-100">{wcu.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-dark-400 mt-3 leading-relaxed">{wcu.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 dark:border-dark-900 bg-white dark:bg-dark-950 py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-brand-600 text-white">
              <Wallet size={14} />
            </div>
            <span className="font-bold text-slate-800 dark:text-dark-100">FinTrack</span>
          </div>

          <p className="text-xs text-slate-400 dark:text-dark-500">
            &copy; {new Date().getFullYear()} FinTrack Inc. All rights reserved. Made securely with the MERN Stack.
          </p>

          <div className="flex gap-4">
            <a href="#" className="text-slate-400 hover:text-brand-500"><Globe size={18} /></a>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default Landing;
