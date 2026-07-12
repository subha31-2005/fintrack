import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  PiggyBank, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Calendar, 
  Loader2, 
  ChevronRight,
  Plus,
  Sparkles,
  BellRing
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [summary, setSummary] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    savings: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [upcomingBills, setUpcomingBills] = useState([]);
  const [goals, setGoals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Expense Add Form
  const [quickExpense, setQuickExpense] = useState({
    title: '',
    amount: '',
    category: '',
    paymentMethod: 'cash'
  });
  const [addingExpense, setAddingExpense] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, transRes, billsRes, goalsRes, catRes] = await Promise.all([
        api.get('/transactions/summary'),
        api.get('/transactions?limit=5'),
        api.get('/reminders'),
        api.get('/goals'),
        api.get('/categories')
      ]);

      if (summaryRes.data.success) setSummary(summaryRes.data.data);
      if (transRes.data.success) setRecentTransactions(transRes.data.data.transactions);
      if (billsRes.data.success) {
        setUpcomingBills(billsRes.data.data.filter(b => b.status === 'pending').slice(0, 3));
      }
      if (goalsRes.data.success) setGoals(goalsRes.data.data.slice(0, 3));
      if (catRes.data.success) {
        setCategories(catRes.data.data.filter(c => c.type === 'expense'));
      }
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickExpense.title || !quickExpense.amount || !quickExpense.category) {
      return toast.error('Please input a description, amount, and category.');
    }
    setAddingExpense(true);
    try {
      const res = await api.post('/transactions', {
        title: quickExpense.title,
        amount: parseFloat(quickExpense.amount),
        type: 'expense',
        category: quickExpense.category,
        paymentMethod: quickExpense.paymentMethod,
        date: new Date().toISOString()
      });
      if (res.data && res.data.success) {
        toast.success('Quick expense logged!');
        setQuickExpense({ title: '', amount: '', category: '', paymentMethod: 'cash' });
        // Reload all data
        fetchDashboardData();
      }
    } catch (err) {
      toast.error('Failed to log quick expense.');
    } finally {
      setAddingExpense(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-12rem)] flex flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-brand-500" size={36} />
        <p className="text-xs text-slate-400">Assembling your workspace dashboard...</p>
      </div>
    );
  }

  // Calculate ratio metrics for visual progress
  const incomeSum = summary.totalIncome;
  const expenseSum = summary.totalExpenses;
  const expensePercentage = incomeSum > 0 ? Math.min(100, (expenseSum / incomeSum) * 100) : 0;
  const remainingPercentage = Math.max(0, 100 - expensePercentage);

  return (
    <div className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 rounded-3xl text-white shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="z-10">
          <h1 className="text-xl font-bold flex items-center gap-2">
            Welcome to FinTrack Pro <Sparkles size={18} className="text-amber-300 animate-pulse" />
          </h1>
          <p className="text-xs text-white/80 mt-1 max-w-xl">Your dashboard shows live summaries. Ask our AI advisor on the sidebar tips on how to save more money!</p>
        </div>
        <Link 
          to="/dashboard/ai-advisor"
          className="px-4 py-2.5 bg-white text-brand-600 hover:bg-slate-50 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all z-10"
        >
          <span>Ask AI Advisor</span>
          <ChevronRight size={14} />
        </Link>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Net Balance */}
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Total Balance</span>
            <div className="p-2 bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 rounded-xl">
              <Wallet size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-xl font-black text-slate-800 dark:text-dark-100">
              ${summary.totalBalance.toFixed(2)}
            </h2>
            <p className="text-[10px] text-slate-400 mt-1">Available capital at rest</p>
          </div>
        </div>

        {/* Total Income */}
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Total Income</span>
            <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-xl font-black text-slate-800 dark:text-dark-100">
              +${summary.totalIncome.toFixed(2)}
            </h2>
            <p className="text-[10px] text-emerald-550 dark:text-emerald-400 mt-1 font-semibold flex items-center gap-1">
              <ArrowUpRight size={12} />
              Cash Inflow
            </p>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Total Expenses</span>
            <div className="p-2 bg-rose-50 dark:bg-rose-955/20 text-rose-600 dark:text-rose-400 rounded-xl">
              <TrendingDown size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-xl font-black text-slate-800 dark:text-dark-100">
              -${summary.totalExpenses.toFixed(2)}
            </h2>
            <p className="text-[10px] text-rose-550 dark:text-rose-450 mt-1 font-semibold flex items-center gap-1">
              <ArrowDownLeft size={12} />
              Cash Outflow
            </p>
          </div>
        </div>

        {/* Savings */}
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 dark:text-dark-500 uppercase tracking-wider">Savings (Net)</span>
            <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl">
              <PiggyBank size={16} />
            </div>
          </div>
          <div className="mt-3">
            <h2 className="text-xl font-black text-slate-800 dark:text-dark-100">
              ${summary.savings.toFixed(2)}
            </h2>
            <p className="text-[10px] text-slate-400 mt-1">Accumulated reserves</p>
          </div>
        </div>

      </div>

      {/* Charts & Ratio Analytics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Visual Balance Ratio */}
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm lg:col-span-2">
          <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100 mb-4">Cash Ratio Balance</h2>
          
          <div className="space-y-4">
            
            {/* Visual Bar Ratio Chart */}
            <div className="h-6 w-full rounded-xl overflow-hidden flex bg-slate-100 dark:bg-dark-800">
              <div 
                className="h-full bg-emerald-500 transition-all duration-550" 
                style={{ width: `${remainingPercentage}%` }}
                title={`Savings Rate: ${remainingPercentage.toFixed(1)}%`}
              />
              <div 
                className="h-full bg-rose-500 transition-all duration-550" 
                style={{ width: `${expensePercentage}%` }}
                title={`Expense Ratio: ${expensePercentage.toFixed(1)}%`}
              />
            </div>

            {/* Ratio Details */}
            <div className="flex justify-between items-center text-xs">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-slate-500 dark:text-dark-400">Savings Ratio: **{remainingPercentage.toFixed(1)}%**</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500" />
                <span className="text-slate-500 dark:text-dark-400">Expense Ratio: **{expensePercentage.toFixed(1)}%**</span>
              </div>
            </div>

            {/* Financial Status Message */}
            <div className="p-4 bg-slate-50 dark:bg-dark-950 rounded-2xl border border-slate-100 dark:border-dark-850/60 text-slate-600 dark:text-dark-300 text-xs leading-relaxed mt-2">
              {expensePercentage > 80 ? (
                <span>⚠️ **Alert**: Your expenses are taking up **{expensePercentage.toFixed(1)}%** of your total inflow. Ask our AI advisor on the sidebar for tips on cutting down dining out or subscription plans.</span>
              ) : expensePercentage > 50 ? (
                <span>⚖️ **Warning**: You are saving **{remainingPercentage.toFixed(1)}%** of your total income. Consider checking your monthly category budgets to keep your savings above 30%.</span>
              ) : (
                <span>🎉 **Healthy**: Exceptional job! You are saving **{remainingPercentage.toFixed(1)}%** of your total cash inflow. Set up higher savings goals to optimize your reserves.</span>
              )}
            </div>
          </div>
        </div>

        {/* Quick Add Expense Widget */}
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100 mb-4">Quick Log Expense</h2>
          <form onSubmit={handleQuickAdd} className="space-y-3 text-xs text-left">
            <div>
              <input
                type="text"
                placeholder="Description (e.g., Starbucks)"
                required
                value={quickExpense.title}
                onChange={(e) => setQuickExpense({ ...quickExpense, title: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                placeholder="Amount ($)"
                required
                value={quickExpense.amount}
                onChange={(e) => setQuickExpense({ ...quickExpense, amount: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
              />
              <select
                value={quickExpense.category}
                onChange={(e) => setQuickExpense({ ...quickExpense, category: e.target.value })}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 outline-none text-slate-600 dark:text-dark-300"
              >
                <option value="">Category</option>
                {categories.map(c => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={addingExpense}
              className="w-full py-3 bg-brand-650 hover:bg-brand-700 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50"
            >
              {addingExpense ? <Loader2 size={13} className="animate-spin" /> : <Plus size={14} />}
              <span>Quick Log</span>
            </button>
          </form>
        </div>

      </div>

      {/* Ledger & Targets Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent Ledger Entries */}
        <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Recent Transactions</h2>
            <Link 
              to="/dashboard/transactions" 
              className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
            >
              <span>View All</span>
              <ChevronRight size={12} />
            </Link>
          </div>

          <div className="space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-center py-10 text-xs text-slate-400">No transactions recorded yet.</p>
            ) : (
              recentTransactions.map((t) => (
                <div key={t._id} className="flex items-center justify-between p-3 rounded-2xl border border-slate-50 dark:border-dark-850 hover:bg-slate-50/40 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl border ${
                      t.type === 'income' 
                        ? 'bg-emerald-50/50 border-emerald-100/50 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400' 
                        : 'bg-rose-50/50 border-rose-100/50 text-rose-600 dark:bg-rose-955/15 dark:border-rose-900/30 dark:text-rose-450'
                    }`}>
                      {t.type === 'income' ? <ArrowUpRight size={14} /> : <ArrowDownLeft size={14} />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-dark-100">{t.title}</p>
                      <p className="text-[9px] text-slate-400 dark:text-dark-500 font-semibold mt-0.5 capitalize">
                        {t.category?.name || 'Uncategorized'} • {new Date(t.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <span className={`text-xs font-black ${
                    t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Dynamic Panels: Bills & Savings Goals */}
        <div className="space-y-6">
          
          {/* Upcoming Bills */}
          <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100 flex items-center gap-1.5">
                Upcoming Bills
                <BellRing size={14} className="text-brand-500 animate-bounce" />
              </h2>
              <Link 
                to="/dashboard/reminders" 
                className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
              >
                <span>Manage</span>
                <ChevronRight size={12} />
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingBills.length === 0 ? (
                <p className="text-center py-6 text-xs text-slate-400">No upcoming bills scheduled.</p>
              ) : (
                upcomingBills.map((bill) => (
                  <div key={bill._id} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-dark-950/40 border border-slate-100 dark:border-dark-850">
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-dark-100">{bill.title}</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Due: {new Date(bill.dueDate).toLocaleDateString()}</p>
                    </div>
                    <span className="text-xs font-extrabold text-slate-700 dark:text-dark-250">
                      ${bill.amount.toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Active Savings Goals */}
          <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Savings Targets</h2>
              <Link 
                to="/dashboard/savings" 
                className="text-[10px] font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
              >
                <span>All Goals</span>
                <ChevronRight size={12} />
              </Link>
            </div>

            <div className="space-y-3.5">
              {goals.length === 0 ? (
                <p className="text-center py-6 text-xs text-slate-400">No active goals configured.</p>
              ) : (
                goals.map((goal) => {
                  const percent = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                  return (
                    <div key={goal._id} className="space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-slate-750 dark:text-dark-200">{goal.name}</span>
                        <span className="font-bold text-brand-600 dark:text-brand-400">{percent.toFixed(0)}%</span>
                      </div>
                      
                      {/* Bar container */}
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-dark-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-brand-500 rounded-full transition-all duration-350"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Dashboard;
