import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Loader2, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  PieChart,
  Check,
  X
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

  // Modal states
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Inline editing states (Makes updates instant on the card!)
  const [inlineEditingId, setInlineEditingId] = useState(null);
  const [inlineAmount, setInlineAmount] = useState('');

  // Form states
  const [newBudget, setNewBudget] = useState({
    category: '',
    limitAmount: '',
    month: selectedMonth
  });

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data && res.data.success) {
        setCategories(res.data.data.filter(c => c.type === 'expense'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchBudgets = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    try {
      const res = await api.get(`/budgets?month=${selectedMonth}`);
      if (res.data && res.data.success) {
        setBudgets(res.data.data);
      }
    } catch (err) {
      toast.error('Failed to retrieve budgets');
    } finally {
      if (showSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchBudgets(true);
    setNewBudget(prev => ({ ...prev, month: selectedMonth }));
    setInlineEditingId(null); // Reset inline edit when month changes
  }, [selectedMonth]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!newBudget.category || !newBudget.limitAmount) {
      return toast.error('Please select a category and input a limit');
    }
    setSubmitting(true);
    try {
      const res = await api.post('/budgets', {
        category: newBudget.category,
        limitAmount: parseFloat(newBudget.limitAmount),
        month: selectedMonth
      });
      if (res.data && res.data.success) {
        toast.success('Budget limit registered!');
        setIsAddOpen(false);
        setNewBudget({ category: '', limitAmount: '', month: selectedMonth });
        fetchBudgets(false); // Background update for instant feel
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to establish budget');
    } finally {
      setSubmitting(false);
    }
  };

  const startInlineEdit = (b) => {
    setInlineEditingId(b._id);
    setInlineAmount(b.limitAmount.toString());
  };

  const handleInlineSave = async (id) => {
    if (!inlineAmount) {
      return toast.error('Please input a limit amount');
    }
    setSubmitting(true);
    try {
      const res = await api.put(`/budgets/${id}`, {
        limitAmount: parseFloat(inlineAmount)
      });
      if (res.data && res.data.success) {
        toast.success('Budget limit updated!');
        setInlineEditingId(null);
        fetchBudgets(false); // Background update for instant feel
      }
    } catch (err) {
      toast.error('Failed to update budget limit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e, id) => {
    if (e.key === 'Enter') {
      handleInlineSave(id);
    } else if (e.key === 'Escape') {
      setInlineEditingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this budget limit?')) return;
    try {
      const res = await api.delete(`/budgets/${id}`);
      if (res.data && res.data.success) {
        toast.success('Budget limit deleted');
        fetchBudgets(false); // Background update for instant feel
      }
    } catch (err) {
      toast.error('Failed to delete budget limit');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-dark-100">Category Budgets</h1>
          <p className="text-xs text-slate-400 dark:text-dark-500 mt-1">Set monthly limits to maintain healthy spending habits</p>
        </div>
        
        <div className="flex items-center gap-3 self-start">
          {/* Month Selector */}
          <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 dark:border-dark-800 rounded-xl bg-white dark:bg-dark-900">
            <Calendar size={15} className="text-slate-400" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="text-xs font-semibold bg-transparent outline-none text-slate-700 dark:text-dark-300 cursor-pointer"
            />
          </div>

          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md shadow-brand-600/10 active:scale-95 transition-all"
          >
            <Plus size={16} />
            <span>Set Budget</span>
          </button>
        </div>
      </div>

      {/* Budgets Grid */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader2 className="animate-spin text-brand-500" size={32} />
          <span className="text-xs text-slate-400">Loading monthly budget limits...</span>
        </div>
      ) : budgets.length === 0 ? (
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-3">
          <div className="p-3 bg-slate-50 dark:bg-dark-950 rounded-2xl text-slate-400">
            <PieChart size={28} />
          </div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-dark-200 mt-2">No Budgets Set</h3>
          <p className="text-xs text-slate-400 max-w-sm mt-1">You haven't set any category budgets for **{selectedMonth}**. Create one to start monitoring your category bounds.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {budgets.map((b) => {
            const spentPercent = Math.min(100, (b.spentAmount / b.limitAmount) * 100);
            const remaining = b.limitAmount - b.spentAmount;
            const isExceeded = b.spentAmount > b.limitAmount;
            const isNearLimit = b.spentAmount > b.limitAmount * 0.8 && !isExceeded;

            return (
              <div 
                key={b._id} 
                className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md"
              >
                {/* Category Header */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <span 
                      className="w-3.5 h-3.5 rounded-full" 
                      style={{ backgroundColor: b.category?.color || '#cbd5e1' }}
                    />
                    <h3 className="text-sm font-bold text-slate-850 dark:text-dark-100">
                      {b.category?.name || 'Category'}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1.5 z-10">
                    {/* Inline Edit Trigger */}
                    {inlineEditingId !== b._id && (
                      <button
                        onClick={() => startInlineEdit(b)}
                        className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 dark:bg-dark-950 dark:hover:bg-dark-800 text-slate-450 hover:text-slate-700 dark:text-dark-400 transition-colors"
                        title="Edit Limit"
                      >
                        <Edit3 size={12} />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(b._id)}
                      className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 dark:bg-dark-950 dark:hover:bg-rose-955/20 text-slate-455 hover:text-rose-500 dark:text-dark-500 transition-colors"
                      title="Delete Limit"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {/* Spending Progress & Info */}
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Spent</span>
                      <span className="text-base font-black text-slate-800 dark:text-dark-100">
                        ${b.spentAmount.toFixed(2)}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Limit</span>
                      
                      {/* Interactive inline editing or regular view */}
                      {inlineEditingId === b._id ? (
                        <div className="flex items-center gap-1 mt-0.5 animate-in fade-in zoom-in-95 duration-150">
                          <input
                            type="number"
                            step="0.01"
                            value={inlineAmount}
                            onChange={(e) => setInlineAmount(e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, b._id)}
                            className="w-16 px-1.5 py-0.5 border border-brand-500 rounded-lg text-xs bg-white dark:bg-dark-950 outline-none text-right font-black"
                            autoFocus
                          />
                          <button
                            onClick={() => handleInlineSave(b._id)}
                            className="p-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition-colors"
                          >
                            <Check size={10} />
                          </button>
                          <button
                            onClick={() => setInlineEditingId(null)}
                            className="p-1 rounded-lg bg-slate-200 hover:bg-slate-350 dark:bg-dark-800 text-slate-700 dark:text-dark-300 transition-colors"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-sm font-extrabold text-slate-600 dark:text-dark-300">
                          ${b.limitAmount.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1.5">
                    <div className="h-2 w-full bg-slate-100 dark:bg-dark-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          isExceeded 
                            ? 'bg-rose-500' 
                            : isNearLimit 
                            ? 'bg-amber-500' 
                            : 'bg-brand-500'
                        }`}
                        style={{ width: `${spentPercent}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between text-[9px] font-bold tracking-wide uppercase">
                      <span className={`${
                        isExceeded 
                          ? 'text-rose-500' 
                          : isNearLimit 
                          ? 'text-amber-550' 
                          : 'text-slate-400'
                      }`}>
                        {spentPercent.toFixed(0)}% Utilized
                      </span>
                      <span>
                        {isExceeded ? (
                          <span className="text-rose-500 font-black">Exceeded by ${Math.abs(remaining).toFixed(2)}</span>
                        ) : (
                          <span className="text-slate-450">${remaining.toFixed(2)} Left</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Exceed Warnings */}
                  {isExceeded && (
                    <div className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-955/15 border border-rose-100/50 dark:border-rose-900/25 rounded-2xl text-[10px] text-rose-600 dark:text-rose-400 animate-in fade-in slide-in-from-top-2 duration-200">
                      <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                      <span>**Warning**: Budget exceeded! Ask AI advisor how to cut expenditures.</span>
                    </div>
                  )}
                  {isNearLimit && (
                    <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-955/15 border border-amber-100/50 dark:border-amber-900/25 rounded-2xl text-[10px] text-amber-700 dark:text-amber-400 animate-in fade-in slide-in-from-top-2 duration-200">
                      <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                      <span>**Caution**: You have spent over 80% of your category allowance.</span>
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* ================= ADD BUDGET LIMIT MODAL ================= */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-800 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Set Monthly Budget Limit</h2>
              <button 
                onClick={() => setIsAddOpen(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-dark-500 dark:hover:text-dark-300 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs text-left">
              
              {/* Category selector */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Expense Category *</label>
                <select
                  required
                  value={newBudget.category}
                  onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-700 dark:text-dark-300 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Limit Amount */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Monthly Limit ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  required
                  value={newBudget.limitAmount}
                  onChange={(e) => setNewBudget({ ...newBudget, limitAmount: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>

              {/* Month information */}
              <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-dark-950 rounded-xl text-slate-500 text-[10px]">
                <HelpCircle size={14} className="text-slate-450" />
                <span>This limit will apply to the calendar month of **{selectedMonth}**.</span>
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
                    <span>Establishing...</span>
                  </>
                ) : (
                  <span>Establish Budget Limit</span>
                )}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Budgets;
