import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { 
  Menu, 
  Bell, 
  LogOut, 
  User, 
  Settings,
  Info,
  DollarSign,
  Calendar,
  Award
} from 'lucide-react';
import { motion, useAnimation, AnimatePresence } from 'framer-motion';
import api from '../services/api';

// Realistic SVG Table Lamp Icon
const TableLampIcon = ({ theme, isGlow }) => {
  const isOn = theme === 'light' || isGlow;
  return (
    <svg width="28" height="28" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="overflow-visible select-none">
      {/* Light beam glow filter definition */}
      {isOn && (
        <defs>
          <radialGradient id="lampGlow" cx="20" cy="18" r="16" fx="20" fy="18">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}

      {/* Light Cone beam shine */}
      {isOn && (
        <path 
          d="M15 16 L25 16 L34 33 L6 33 Z" 
          fill="url(#lampGlow)" 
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
        d="M15 33 H25" 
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
        style={{ filter: isOn ? 'drop-shadow(0 0 5px #fbbf24)' : 'none' }}
      />

      {/* Lamp Shade */}
      <path 
        d="M13 16 L27 16 L24 8 H16 Z" 
        fill={isOn ? '#fef3c7' : '#1e293b'} 
        stroke={isOn ? '#d97706' : '#334155'} 
        strokeWidth="1.5"
        strokeLinejoin="round" 
      />
    </svg>
  );
};

const Navbar = ({ onMenuClick, user = null, onLogout }) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [notificationsList, setNotificationsList] = useState([]);
  
  // Cinematic transition state
  const [transitionState, setTransitionState] = useState({
    active: false,
    direction: 'on', // 'on' (dark->light) or 'off' (light->dark)
    x: 0,
    y: 0
  });

  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const lampRef = useRef(null);
  const navigate = useNavigate();
  const cordControls = useAnimation();

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications');
      if (res.data && res.data.success) {
        setNotificationsList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  };

  // Handle outside clicks to close dropdowns
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Theme Syncing (Fires when theme changes)
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Fetch notifications on mount and set polling
  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 20000); // Poll every 20 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const handlePullCord = () => {
    if (transitionState.active) return; // Prevent double trigger

    const rect = lampRef.current.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const nextDirection = theme === 'dark' ? 'on' : 'off';

    // 1. Trigger realistic swing & pull animation on the cord
    cordControls.start({
      y: [0, 5, 0],
      rotate: [0, -20, 16, -12, 8, -4, 2, 0],
      transition: { duration: 1.4, ease: "easeOut" }
    });

    // 2. Set transition overlay active
    setTransitionState({
      active: true,
      direction: nextDirection,
      x,
      y
    });

    // 3. Delayed theme switch midway through the animation
    const midPointDelay = nextDirection === 'on' ? 800 : 900;
    setTimeout(() => {
      setTheme(nextDirection === 'on' ? 'light' : 'dark');
    }, midPointDelay);
  };

  const handleNotifClick = async () => {
    const nextState = !isNotifOpen;
    setIsNotifOpen(nextState);
    
    // When opening the notifications panel, mark all as read automatically
    if (nextState) {
      try {
        const unreadNotifs = notificationsList.filter(n => !n.isRead);
        if (unreadNotifs.length > 0) {
          await api.post('/notifications/read-all');
          setNotificationsList(prev => prev.map(n => ({ ...n, isRead: true })));
        }
      } catch (err) {
        console.error('Failed to mark notifications as read:', err);
      }
    }
  };

  const unreadCount = notificationsList.filter(n => !n.isRead).length;

  const getNotifIcon = (type) => {
    switch (type) {
      case 'budget':
        return <DollarSign className="text-amber-500" size={16} />;
      case 'bill':
        return <Calendar className="text-indigo-500" size={16} />;
      case 'goal':
        return <Award className="text-emerald-500" size={16} />;
      default:
        return <Info className="text-blue-500" size={16} />;
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between h-16 px-6 border-b border-slate-100 dark:border-dark-800/80 bg-white/80 dark:bg-dark-900/80 backdrop-blur-md">
        
        {/* Left: Mobile menu button & page title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-dark-400 dark:hover:bg-dark-800 lg:hidden"
          >
            <Menu size={20} />
          </button>
          <span className="hidden md:inline text-sm text-slate-400 dark:text-dark-500 font-medium">
            Welcome back
          </span>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          
          {/* Table Lamp Theme Toggle */}
          <div 
            className="relative flex items-center justify-center w-12 h-12 rounded-xl hover:bg-slate-100/50 dark:hover:bg-dark-800/40 transition-colors cursor-pointer select-none" 
            ref={lampRef}
            onClick={handlePullCord}
          >
            {/* Lamp Base and Shade */}
            <div className="relative pointer-events-none">
              <TableLampIcon theme={theme} isGlow={transitionState.active && transitionState.direction === 'on'} />
            </div>

            {/* Absolute Cord layer to handle rotation and hover triggers */}
            <div className="absolute inset-0 pointer-events-none">
              <svg width="48" height="48" viewBox="0 0 48 48" className="overflow-visible">
                <motion.g
                  style={{ transformOrigin: "29px 20px" }}
                  animate={cordControls}
                  whileHover={{ rotate: [-3, 3, -1, 1, 0], transition: { duration: 0.6 } }}
                  className="pointer-events-auto cursor-pointer"
                >
                  {/* Cord Line */}
                  <line 
                    x1="29" 
                    y1="20" 
                    x2="29" 
                    y2="31" 
                    stroke={theme === 'light' ? '#78350f' : '#64748b'} 
                    strokeWidth="1.2" 
                  />
                  {/* Pull chain circle */}
                  <circle 
                    cx="29" 
                    cy="31" 
                    r="1.8" 
                    fill={theme === 'light' ? '#d97706' : '#475569'} 
                    stroke={theme === 'light' ? '#b45309' : '#334155'}
                    strokeWidth="0.5"
                  />
                  {/* Larger Invisible click helper */}
                  <circle 
                    cx="29" 
                    cy="31" 
                    r="6" 
                    fill="transparent" 
                  />
                </motion.g>
              </svg>
            </div>
          </div>

          {/* Notifications center */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={handleNotifClick}
              className="relative p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-dark-400 dark:hover:bg-dark-800 transition-colors"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white dark:ring-dark-900" />
              )}
            </button>

            {/* Notifications Dropdown */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2.5 w-80 max-h-[400px] overflow-y-auto rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-xl py-3 z-50">
                <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100 dark:border-dark-800">
                  <span className="text-sm font-semibold text-slate-800 dark:text-dark-100">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="text-xs bg-brand-50 dark:bg-brand-950 text-brand-600 dark:text-brand-400 px-2 py-0.5 rounded-full font-medium">
                      {unreadCount} New
                    </span>
                  )}
                </div>
                <div className="divide-y divide-slate-50 dark:divide-dark-800/50">
                  {notificationsList.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 dark:text-dark-500 text-xs">
                      No notifications yet.
                    </div>
                  ) : (
                    notificationsList.map((notif) => (
                      <div 
                        key={notif._id} 
                        className={`p-4 hover:bg-slate-50 dark:hover:bg-dark-800/40 transition-colors flex gap-3 ${
                          !notif.isRead ? 'bg-slate-50/50 dark:bg-dark-800/20' : ''
                        }`}
                      >
                        <div className="p-2 h-fit rounded-lg bg-slate-100 dark:bg-dark-800">
                          {getNotifIcon(notif.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-800 dark:text-dark-100">{notif.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-dark-400 mt-1 whitespace-pre-wrap leading-relaxed">{notif.message}</p>
                          <span className="text-[9px] text-slate-400 dark:text-dark-500 mt-2 block">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="h-6 w-px bg-slate-200 dark:bg-dark-800" />

          {/* User Profile dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-800 transition-colors"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white flex items-center justify-center font-bold text-sm ring-2 ring-brand-500/20">
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="hidden sm:inline text-sm font-semibold text-slate-700 dark:text-dark-200">
                {user?.name || 'Guest User'}
              </span>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2.5 w-56 rounded-2xl border border-slate-100 dark:border-dark-800 bg-white dark:bg-dark-900 shadow-xl py-2 z-50">
                <div className="px-4 py-2.5 border-b border-slate-100 dark:border-dark-800">
                  <p className="text-xs text-slate-400 dark:text-dark-500">Signed in as</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-dark-100 truncate">{user?.email || 'guest@fintrack.com'}</p>
                </div>

                <div className="p-1.5 space-y-1">
                  <RouterLink
                    to="/dashboard/settings"
                    onClick={() => setIsProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-slate-600 dark:text-dark-300 hover:bg-slate-50 dark:hover:bg-dark-800/60 transition-colors"
                  >
                    <Settings size={16} />
                    <span>Settings</span>
                  </RouterLink>
                  
                  <button
                    onClick={() => {
                      setIsProfileOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-955/20 transition-colors"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Cinematic Lighting Transition Full-Screen Masks */}
      <AnimatePresence>
        {transitionState.active && (
          transitionState.direction === 'on' ? (
            // Light ON: Radial spread expanding from the lamp coordinates
            <motion.div
              key="light-transition-mask"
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
              key="dark-transition-mask"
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
    </>
  );
};

export default Navbar;
