import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Loader2, 
  Calendar, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Bell,
  RefreshCw
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Reminders = () => {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form State
  const [newReminder, setNewReminder] = useState({
    title: '',
    amount: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 week fallback
    repeat: 'none'
  });

  const fetchReminders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reminders');
      if (res.data && res.data.success) {
        setReminders(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to retrieve reminders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReminders();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newReminder.title || !newReminder.amount || !newReminder.dueDate) {
      return toast.error('Please fill in all required fields');
    }
    setSubmitting(true);
    try {
      const res = await api.post('/reminders', {
        title: newReminder.title,
        amount: parseFloat(newReminder.amount),
        dueDate: newReminder.dueDate,
        repeat: newReminder.repeat
      });
      if (res.data && res.data.success) {
        toast.success('Bill reminder scheduled!');
        setIsAddOpen(false);
        setNewReminder({
          title: '',
          amount: '',
          dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          repeat: 'none'
        });
        fetchReminders();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to schedule reminder');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'pending' ? 'paid' : 'pending';
    try {
      const res = await api.put(`/reminders/${id}`, { status: nextStatus });
      if (res.data && res.data.success) {
        toast.success(`Bill marked as ${nextStatus}!`);
        // Update local list
        setReminders(prev => prev.map(r => r._id === id ? { ...r, status: nextStatus } : r));
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this bill reminder?')) return;
    try {
      const res = await api.delete(`/reminders/${id}`);
      if (res.data && res.data.success) {
        toast.success('Bill reminder deleted');
        fetchReminders();
      }
    } catch (err) {
      toast.error('Failed to delete reminder');
    }
  };

  // Helper to calculate days remaining
  const getDaysRemaining = (dateString) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateString);
    due.setHours(0, 0, 0, 0);
    const diffTime = due - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-dark-100">Bill Reminders</h1>
          <p className="text-xs text-slate-400 dark:text-dark-500 mt-1">Schedule and monitor your upcoming recurring bills and payments</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/10 active:scale-95 transition-all self-start"
        >
          <Plus size={18} />
          <span>Add Reminder</span>
        </button>
      </div>

      {/* Main List Layout */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-brand-500" size={32} />
          <span className="text-xs text-slate-400">Loading bill reminders...</span>
        </div>
      ) : reminders.length === 0 ? (
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-3 shadow-sm">
          <div className="p-3 bg-slate-50 dark:bg-dark-950 rounded-2xl text-slate-400">
            <Bell size={28} />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-dark-200 mt-2">No Bill Reminders</h3>
          <p className="text-xs text-slate-400 max-w-sm mt-1">You haven't scheduled any bills yet. Add reminders for rent, utilities, subscriptions, or credit card bills.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl overflow-hidden shadow-sm">
          <div className="divide-y divide-slate-55 dark:divide-dark-800/60">
            {reminders.map((r) => {
              const daysLeft = getDaysRemaining(r.dueDate);
              const isPaid = r.status === 'paid';
              
              let statusColor = 'text-amber-500 bg-amber-50 dark:bg-amber-955/20 border-amber-200 dark:border-amber-900/35';
              let statusText = `${daysLeft} days left`;
              
              if (isPaid) {
                statusColor = 'text-emerald-600 bg-emerald-50 dark:bg-emerald-955/20 border-emerald-250 dark:border-emerald-900/35';
                statusText = 'Paid';
              } else if (daysLeft < 0) {
                statusColor = 'text-rose-600 bg-rose-50 dark:bg-rose-955/20 border-rose-250 dark:border-rose-900/35';
                statusText = `${Math.abs(daysLeft)} days overdue`;
              } else if (daysLeft === 0) {
                statusColor = 'text-rose-600 bg-rose-50 dark:bg-rose-955/20 border-rose-250 dark:border-rose-900/35 font-bold';
                statusText = 'Due Today';
              }

              return (
                <div 
                  key={r._id} 
                  className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isPaid ? 'opacity-60 bg-slate-50/10 dark:bg-dark-950/5' : 'hover:bg-slate-50/20 dark:hover:bg-dark-800/10'
                  }`}
                >
                  {/* Left Section: Status Checkbox & Title */}
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => toggleStatus(r._id, r.status)}
                      className={`p-1.5 rounded-xl border-2 transition-all ${
                        isPaid 
                          ? 'bg-emerald-500 border-emerald-600 text-white' 
                          : 'border-slate-300 dark:border-dark-700 hover:border-brand-500'
                      }`}
                      title={isPaid ? "Mark as Pending" : "Mark as Paid"}
                    >
                      {isPaid ? <CheckCircle2 size={16} /> : <div className="w-4 h-4" />}
                    </button>

                    <div>
                      <h3 className={`text-sm font-bold text-slate-800 dark:text-dark-100 ${isPaid ? 'line-through' : ''}`}>
                        {r.title}
                      </h3>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
                        <span className="flex items-center gap-1">
                          <Calendar size={12} />
                          Due: {new Date(r.dueDate).toLocaleDateString()}
                        </span>
                        {r.repeat !== 'none' && (
                          <span className="flex items-center gap-1 text-brand-600 dark:text-brand-400 lowercase">
                            <RefreshCw size={10} />
                            repeats {r.repeat}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Section: Amount, Status tag, Delete */}
                  <div className="flex items-center justify-between sm:justify-end gap-5">
                    <div className="text-right">
                      <div className="text-sm font-black text-slate-800 dark:text-dark-100 flex items-center gap-0.5 justify-end">
                        <DollarSign size={14} className="text-slate-400" />
                        {r.amount.toFixed(2)}
                      </div>
                      <span className={`inline-block mt-1 px-2.5 py-0.5 rounded-full border text-[9px] font-bold ${statusColor}`}>
                        {statusText}
                      </span>
                    </div>

                    <button
                      onClick={() => handleDelete(r._id)}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-rose-50 dark:bg-dark-950 dark:hover:bg-rose-955/20 text-slate-450 hover:text-rose-500 dark:text-dark-500 dark:hover:text-rose-400 transition-all border border-slate-100 dark:border-dark-850"
                      title="Delete Reminder"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= ADD REMINDER MODAL ================= */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-800 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Schedule Bill Reminder</h2>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-dark-500 dark:hover:text-dark-300 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs text-left">
              
              {/* Title */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Bill Description (Title) *</label>
                <input
                  type="text"
                  placeholder="Rent, Netflix, Electricity, etc."
                  required
                  value={newReminder.title}
                  onChange={(e) => setNewReminder({ ...newReminder, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>

              {/* Amount */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Payment Amount ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                  value={newReminder.amount}
                  onChange={(e) => setNewReminder({ ...newReminder, amount: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>

              {/* Due Date & Repeat */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Due Date *</label>
                  <input
                    type="date"
                    required
                    value={newReminder.dueDate}
                    onChange={(e) => setNewReminder({ ...newReminder, dueDate: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all text-slate-700 dark:text-dark-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Repeat Schedule *</label>
                  <select
                    value={newReminder.repeat}
                    onChange={(e) => setNewReminder({ ...newReminder, repeat: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-700 dark:text-dark-300 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                  >
                    <option value="none">One Time (None)</option>
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/10 flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>Scheduling...</span>
                  </>
                ) : (
                  <span>Schedule Bill Reminder</span>
                )}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Reminders;
