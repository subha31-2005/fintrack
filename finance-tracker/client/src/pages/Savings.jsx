import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Loader2, 
  Target, 
  Calendar,
  PiggyBank,
  TrendingUp,
  Award,
  ChevronRight
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Savings = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isContributionOpen, setIsContributionOpen] = useState(false);
  
  const [activeGoal, setActiveGoal] = useState(null);

  // Form states
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '0',
    deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 3 months fallback
  });

  const [contributionAmount, setContributionAmount] = useState('');

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const res = await api.get('/goals');
      if (res.data && res.data.success) {
        setGoals(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to retrieve savings goals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.targetAmount) {
      return toast.error('Goal name and target amount are required');
    }
    setSubmitting(true);
    try {
      const res = await api.post('/goals', {
        name: newGoal.name,
        targetAmount: parseFloat(newGoal.targetAmount),
        currentAmount: parseFloat(newGoal.currentAmount || 0),
        deadline: newGoal.deadline
      });
      if (res.data && res.data.success) {
        toast.success('Savings goal registered!');
        setIsAddOpen(false);
        setNewGoal({
          name: '',
          targetAmount: '',
          currentAmount: '0',
          deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        });
        fetchGoals();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create goal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!activeGoal.name || !activeGoal.targetAmount) {
      return toast.error('Goal name and target amount are required');
    }
    setSubmitting(true);
    try {
      const res = await api.put(`/goals/${activeGoal._id}`, {
        name: activeGoal.name,
        targetAmount: parseFloat(activeGoal.targetAmount),
        currentAmount: parseFloat(activeGoal.currentAmount || 0),
        deadline: activeGoal.deadline.split('T')[0]
      });
      if (res.data && res.data.success) {
        toast.success('Savings goal updated!');
        setIsEditOpen(false);
        fetchGoals();
      }
    } catch (err) {
      toast.error('Failed to update savings goal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleContributionSubmit = async (e) => {
    e.preventDefault();
    const parsedAmount = parseFloat(contributionAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return toast.error('Please input a positive contribution amount');
    }
    setSubmitting(true);
    try {
      const nextCurrentAmount = activeGoal.currentAmount + parsedAmount;
      const res = await api.put(`/goals/${activeGoal._id}`, {
        currentAmount: nextCurrentAmount
      });
      if (res.data && res.data.success) {
        toast.success(`Contributed $${parsedAmount.toFixed(2)} to savings!`);
        setIsContributionOpen(false);
        setContributionAmount('');
        fetchGoals();
      }
    } catch (err) {
      toast.error('Failed to save contribution');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this savings goal?')) return;
    try {
      const res = await api.delete(`/goals/${id}`);
      if (res.data && res.data.success) {
        toast.success('Savings goal deleted');
        fetchGoals();
      }
    } catch (err) {
      toast.error('Failed to delete goal');
    }
  };

  const openEditModal = (g) => {
    setActiveGoal({
      ...g,
      deadline: g.deadline.split('T')[0]
    });
    setIsEditOpen(true);
  };

  const openContributionModal = (g) => {
    setActiveGoal(g);
    setIsContributionOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-dark-100">Savings Goals</h1>
          <p className="text-xs text-slate-400 dark:text-dark-500 mt-1">Plan, contribute, and track progress towards your big dreams</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/10 active:scale-95 transition-all self-start"
        >
          <Plus size={18} />
          <span>New Goal</span>
        </button>
      </div>

      {/* Main Display Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-brand-500" size={32} />
          <span className="text-xs text-slate-400">Loading savings targets...</span>
        </div>
      ) : goals.length === 0 ? (
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-3 shadow-sm">
          <div className="p-3 bg-slate-50 dark:bg-dark-950 rounded-2xl text-slate-400">
            <Target size={28} />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-dark-200 mt-2">No Goals Configured</h3>
          <p className="text-xs text-slate-400 max-w-sm mt-1">You haven't established any savings targets yet. Create a goal like *"Emergency Fund"* or *"Vacation"* to begin.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {goals.map((g) => {
            const progress = Math.min(100, (g.currentAmount / g.targetAmount) * 100);
            const isCompleted = g.currentAmount >= g.targetAmount;
            const remaining = Math.max(0, g.targetAmount - g.currentAmount);

            return (
              <div 
                key={g._id} 
                className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md"
              >
                
                {/* Complete Ribbon Background */}
                {isCompleted && (
                  <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden pointer-events-none">
                    <div className="absolute top-4 -right-8 w-28 bg-emerald-500 text-white text-[9px] font-bold text-center py-1 uppercase tracking-wider rotate-45 flex items-center justify-center gap-1">
                      <Award size={10} />
                      Completed
                    </div>
                  </div>
                )}

                {/* Category Icon & Titles */}
                <div className="flex justify-between items-start mb-4 pr-10">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-dark-950 border border-slate-100 dark:border-dark-850 text-brand-600 dark:text-brand-400">
                      <PiggyBank size={20} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-dark-100">{g.name}</h3>
                      <span className="text-[9px] text-slate-400 dark:text-dark-500 font-semibold uppercase tracking-wider block mt-0.5">
                        Target Date: {new Date(g.deadline).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-400 font-medium">Accumulated:</span>
                    <span className="font-bold text-slate-700 dark:text-dark-200">
                      ${g.currentAmount.toFixed(2)} <span className="text-slate-400 font-normal">of ${g.targetAmount.toFixed(2)}</span>
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="h-2 w-full bg-slate-100 dark:bg-dark-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-550 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-brand-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Remaining Target Text */}
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-medium">
                    <span>Progress: **{progress.toFixed(1)}%**</span>
                    {!isCompleted && <span>Need **${remaining.toFixed(2)}** more</span>}
                  </div>
                </div>

                {/* Operations & Contributions Toolbar */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-dark-850 mt-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditModal(g)}
                      className="p-2 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-dark-950 dark:hover:bg-dark-800 text-slate-500 hover:text-slate-800 transition-colors"
                      title="Edit Goal"
                    >
                      <Edit3 size={13} />
                    </button>
                    <button
                      onClick={() => handleDelete(g._id)}
                      className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-955/20 dark:hover:bg-rose-900/40 text-rose-500 hover:text-rose-700 transition-colors"
                      title="Delete Goal"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {!isCompleted && (
                    <button
                      onClick={() => openContributionModal(g)}
                      className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-50 hover:bg-brand-600 dark:bg-brand-950/40 dark:hover:bg-brand-500 text-brand-600 dark:text-brand-400 hover:text-white font-bold rounded-xl text-[10px] transition-all"
                    >
                      <TrendingUp size={12} />
                      <span>Add Savings</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ================= NEW GOAL MODAL ================= */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-800 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Set Savings Target</h2>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-dark-500 dark:hover:text-dark-300 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs text-left">
              
              {/* Goal Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Goal Description (Name) *</label>
                <input
                  type="text"
                  placeholder="e.g., Emergency Fund, Car, Holiday Trip"
                  required
                  value={newGoal.name}
                  onChange={(e) => setNewGoal({ ...newGoal, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>

              {/* Target & Current */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Target Sum ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="1000.00"
                    required
                    value={newGoal.targetAmount}
                    onChange={(e) => setNewGoal({ ...newGoal, targetAmount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Already Saved ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={newGoal.currentAmount}
                    onChange={(e) => setNewGoal({ ...newGoal, currentAmount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                  />
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Target Deadline Date *</label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={newGoal.deadline}
                    onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all text-slate-700 dark:text-dark-300"
                  />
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
                    <span>Creating...</span>
                  </>
                ) : (
                  <span>Log Savings Goal</span>
                )}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT GOAL MODAL ================= */}
      {isEditOpen && activeGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-800 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Modify Savings Target</h2>
              <button 
                onClick={() => setIsEditOpen(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-dark-500 dark:hover:text-dark-300 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-xs text-left">
              
              {/* Goal Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Goal Description (Name) *</label>
                <input
                  type="text"
                  required
                  value={activeGoal.name}
                  onChange={(e) => setActiveGoal({ ...activeGoal, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>

              {/* Target & Current */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Target Sum ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={activeGoal.targetAmount}
                    onChange={(e) => setActiveGoal({ ...activeGoal, targetAmount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Current Savings ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={activeGoal.currentAmount}
                    onChange={(e) => setActiveGoal({ ...activeGoal, currentAmount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                  />
                </div>
              </div>

              {/* Deadline */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Target Deadline Date *</label>
                <input
                  type="date"
                  required
                  value={activeGoal.deadline}
                  onChange={(e) => setActiveGoal({ ...activeGoal, deadline: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all text-slate-700 dark:text-dark-300"
                />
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
                    <span>Updating...</span>
                  </>
                ) : (
                  <span>Save Target Bounds</span>
                )}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ================= CONTRIBUTE SAVINGS MODAL ================= */}
      {isContributionOpen && activeGoal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-800 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Log Contribution</h2>
              <button 
                onClick={() => setIsContributionOpen(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-dark-500 dark:hover:text-dark-300 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleContributionSubmit} className="p-6 space-y-4 text-xs text-left">
              
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Goal Destination</label>
                <div className="px-4 py-3 rounded-xl border border-slate-150 dark:border-dark-800 bg-slate-50 dark:bg-dark-950 text-slate-700 dark:text-dark-300 font-bold truncate">
                  {activeGoal.name}
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Contribution Amount ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                  autoFocus
                  value={contributionAmount}
                  onChange={(e) => setContributionAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all text-sm font-bold"
                />
              </div>

              {/* Quick sums */}
              <div className="flex gap-2">
                {[10, 50, 100, 250].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setContributionAmount(amt.toString())}
                    className="flex-1 py-2 border border-slate-200 dark:border-dark-800 bg-slate-50 hover:bg-slate-100 dark:bg-dark-950 dark:hover:bg-dark-800 font-bold rounded-lg text-[10px] text-slate-600 dark:text-dark-300 transition-colors"
                  >
                    +${amt}
                  </button>
                ))}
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
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Commit Contribution</span>
                )}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Savings;
