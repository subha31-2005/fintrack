import React, { useState, useEffect } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  CreditCard, 
  Trash2, 
  Edit3, 
  Loader2, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  TrendingDown,
  CircleAlert
} from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Filters and Pagination State
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentTransaction, setCurrentTransaction] = useState(null);

  // Add Form State
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    type: 'expense',
    category: '',
    date: new Date().toISOString().split('T')[0],
    paymentMethod: 'cash',
    notes: ''
  });

  const fetchCategories = async () => {
    try {
      const res = await api.get('/categories');
      if (res.data && res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page,
        limit: 8,
        sortBy,
        sortOrder,
        search,
        type: typeFilter,
        category: categoryFilter,
        paymentMethod: paymentFilter
      });
      const res = await api.get(`/transactions?${queryParams.toString()}`);
      if (res.data && res.data.success) {
        setTransactions(res.data.data.transactions);
        setTotalPages(res.data.data.pagination.pages);
        setTotalItems(res.data.data.pagination.total);
      }
    } catch (err) {
      toast.error('Failed to retrieve transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [page, typeFilter, categoryFilter, paymentFilter, sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTransactions();
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount || !formData.category) {
      return toast.error('Please fill in all required fields');
    }
    setSubmitting(true);
    try {
      const res = await api.post('/transactions', formData);
      if (res.data && res.data.success) {
        toast.success('Transaction logged successfully!');
        setIsAddModalOpen(false);
        // Reset form
        setFormData({
          title: '',
          amount: '',
          type: 'expense',
          category: '',
          date: new Date().toISOString().split('T')[0],
          paymentMethod: 'cash',
          notes: ''
        });
        fetchTransactions();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!currentTransaction.title || !currentTransaction.amount || !currentTransaction.category) {
      return toast.error('Please fill in all required fields');
    }
    setSubmitting(true);
    try {
      const res = await api.put(`/transactions/${currentTransaction._id}`, {
        title: currentTransaction.title,
        amount: currentTransaction.amount,
        type: currentTransaction.type,
        category: typeof currentTransaction.category === 'object' ? currentTransaction.category._id : currentTransaction.category,
        date: currentTransaction.date.split('T')[0],
        paymentMethod: currentTransaction.paymentMethod,
        notes: currentTransaction.notes
      });
      if (res.data && res.data.success) {
        toast.success('Transaction updated successfully!');
        setIsEditModalOpen(false);
        fetchTransactions();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      const res = await api.delete(`/transactions/${id}`);
      if (res.data && res.data.success) {
        toast.success('Transaction deleted');
        fetchTransactions();
      }
    } catch (err) {
      toast.error('Failed to delete transaction');
    }
  };

  const openEditModal = (t) => {
    setCurrentTransaction({
      ...t,
      date: t.date.split('T')[0]
    });
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-dark-100">Financial Ledger</h1>
          <p className="text-xs text-slate-400 dark:text-dark-500 mt-1">Manage and audit your statements, budgets, and transactions</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md shadow-brand-600/10 active:scale-95 transition-all self-start"
        >
          <Plus size={18} />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl p-5 shadow-sm space-y-4">
        
        {/* Search & Basic Filters */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search by description or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
            />
          </div>
          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <select
              value={typeFilter}
              onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-600 dark:text-dark-350 outline-none text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
            >
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-600 dark:text-dark-350 outline-none text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name} ({c.type})</option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-600 dark:text-dark-350 outline-none text-xs focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
            >
              <option value="">All Methods</option>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="upi">UPI</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>

            <button
              type="submit"
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-250 dark:bg-dark-800 dark:hover:bg-dark-750 text-slate-700 dark:text-dark-200 font-bold rounded-xl text-xs active:scale-95 transition-all"
            >
              Search
            </button>
          </div>
        </form>

        {/* Sort Order Toggles */}
        <div className="flex items-center gap-4 text-xs pt-2 border-t border-slate-50 dark:border-dark-800/60">
          <span className="text-slate-400 font-semibold">Sort By:</span>
          <div className="flex gap-2">
            {['date', 'amount', 'title'].map((field) => (
              <button
                key={field}
                onClick={() => {
                  if (sortBy === field) {
                    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
                  } else {
                    setSortBy(field);
                    setSortOrder('desc');
                  }
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg border font-semibold capitalize transition-all ${
                  sortBy === field
                    ? 'bg-brand-50 border-brand-200 dark:bg-brand-950/40 dark:border-brand-800 text-brand-600 dark:text-brand-400'
                    : 'border-slate-150 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-850 text-slate-500 dark:text-dark-400'
                }`}
              >
                {field} {sortBy === field && (sortOrder === 'asc' ? '▲' : '▼')}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Ledger Table / List */}
      <div className="bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center gap-3">
            <Loader2 className="animate-spin text-brand-500" size={32} />
            <span className="text-xs text-slate-400">Loading ledger entries...</span>
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-20 flex flex-col items-center justify-center gap-3 text-center">
            <div className="p-3 bg-slate-50 dark:bg-dark-950 rounded-2xl text-slate-400">
              <CircleAlert size={28} />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-dark-200 mt-2">No Transactions Found</h3>
            <p className="text-xs text-slate-400 max-w-sm mt-1">Try relaxing your search terms or add a new transaction manually to see it in the ledger.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-dark-800/80 bg-slate-50/50 dark:bg-dark-950/10 text-xs font-semibold text-slate-400 dark:text-dark-500">
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Payment</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-dark-800/50 text-xs text-slate-600 dark:text-dark-300">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-slate-50/50 dark:hover:bg-dark-800/20 transition-colors">
                    {/* Title & Notes */}
                    <td className="px-6 py-4.5">
                      <div className="font-semibold text-slate-800 dark:text-dark-100">{t.title}</div>
                      {t.notes && <div className="text-[10px] text-slate-400 mt-0.5 max-w-[200px] truncate">{t.notes}</div>}
                    </td>
                    
                    {/* Category Label */}
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2.5 h-2.5 rounded-full" 
                          style={{ backgroundColor: t.category?.color || '#cbd5e1' }}
                        />
                        <span className="font-medium text-slate-700 dark:text-dark-250">
                          {t.category?.name || 'Uncategorized'}
                        </span>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-slate-400" />
                        <span>{new Date(t.date).toLocaleDateString()}</span>
                      </div>
                    </td>

                    {/* Payment Method */}
                    <td className="px-6 py-4.5 capitalize">
                      <div className="flex items-center gap-1.5">
                        <CreditCard size={13} className="text-slate-400" />
                        <span>{t.paymentMethod.replace('_', ' ')}</span>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4.5 text-right font-bold">
                      <div className={`flex items-center justify-end gap-1 ${
                        t.type === 'income' 
                          ? 'text-emerald-600 dark:text-emerald-400' 
                          : 'text-rose-600 dark:text-rose-450'
                      }`}>
                        {t.type === 'income' ? <ArrowUpRight size={13} /> : <ArrowDownLeft size={13} />}
                        <span>${t.amount.toFixed(2)}</span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4.5 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => openEditModal(t)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-dark-800 text-slate-500 hover:text-slate-800 dark:text-dark-400 dark:hover:text-dark-250 transition-colors"
                          title="Edit Entry"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(t._id)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 transition-colors"
                          title="Delete Entry"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Toolbar */}
        {!loading && totalPages > 1 && (
          <div className="px-6 py-4 border-t border-slate-100 dark:border-dark-800/80 flex items-center justify-between bg-slate-50/50 dark:bg-dark-950/10 text-xs">
            <span className="text-slate-400 font-medium">
              Showing page **{page}** of **{totalPages}** ({totalItems} entries)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-500 dark:text-dark-400 hover:bg-slate-50 dark:hover:bg-dark-850 disabled:opacity-50 transition-all"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-500 dark:text-dark-400 hover:bg-slate-50 dark:hover:bg-dark-850 disabled:opacity-50 transition-all"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= ADD TRANSACTION MODAL ================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-800 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Log New Cash Flow</h2>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-dark-500 dark:hover:text-dark-300 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4 text-xs text-left">
              
              {/* Type Switcher */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">Flow Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'expense' })}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                      formData.type === 'expense'
                        ? 'bg-rose-50 border-rose-200 dark:bg-rose-955/20 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 ring-2 ring-rose-500/10'
                        : 'border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-850 text-slate-500 dark:text-dark-400'
                    }`}
                  >
                    <TrendingDown size={14} />
                    <span>Expense</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'income' })}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                      formData.type === 'income'
                        ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-955/20 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                        : 'border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-850 text-slate-500 dark:text-dark-400'
                    }`}
                  >
                    <TrendingUp size={14} />
                    <span>Income</span>
                  </button>
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Description (Title) *</label>
                <input
                  type="text"
                  placeholder="Grocery, Salary, Fuel, etc."
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>

              {/* Amount & Method */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Amount ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Payment Method *</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-700 dark:text-dark-300 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>

              {/* Category & Date */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Category *</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-700 dark:text-dark-300 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                  >
                    <option value="">Select Category</option>
                    {categories
                      .filter(c => c.type === formData.type)
                      .map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Transaction Date</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all text-slate-700 dark:text-dark-300"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Notes (Optional)</label>
                <textarea
                  placeholder="Memo, serial numbers, locations, etc."
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none"
                />
              </div>

              {/* Submit Button */}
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
                  <span>Log Transaction</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT TRANSACTION MODAL ================= */}
      {isEditModalOpen && currentTransaction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white dark:bg-dark-900 border border-slate-100 dark:border-dark-800 rounded-3xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-dark-800 flex justify-between items-center">
              <h2 className="text-sm font-bold text-slate-800 dark:text-dark-100">Edit Ledger Record</h2>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-450 hover:text-slate-700 dark:text-dark-500 dark:hover:text-dark-300 text-sm font-semibold"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-xs text-left">
              
              {/* Type Switcher */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-2">Flow Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setCurrentTransaction({ ...currentTransaction, type: 'expense' })}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                      currentTransaction.type === 'expense'
                        ? 'bg-rose-50 border-rose-200 dark:bg-rose-955/20 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 ring-2 ring-rose-500/10'
                        : 'border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-855 text-slate-500 dark:text-dark-400'
                    }`}
                  >
                    <TrendingDown size={14} />
                    <span>Expense</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentTransaction({ ...currentTransaction, type: 'income' })}
                    className={`py-3 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all ${
                      currentTransaction.type === 'income'
                        ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-955/20 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/10'
                        : 'border-slate-200 dark:border-dark-800 hover:bg-slate-50 dark:hover:bg-dark-855 text-slate-500 dark:text-dark-400'
                    }`}
                  >
                    <TrendingUp size={14} />
                    <span>Income</span>
                  </button>
                </div>
              </div>

              {/* Title Input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Description (Title) *</label>
                <input
                  type="text"
                  required
                  value={currentTransaction.title}
                  onChange={(e) => setCurrentTransaction({ ...currentTransaction, title: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                />
              </div>

              {/* Amount & Method */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Amount ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={currentTransaction.amount}
                    onChange={(e) => setCurrentTransaction({ ...currentTransaction, amount: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Payment Method *</label>
                  <select
                    value={currentTransaction.paymentMethod}
                    onChange={(e) => setCurrentTransaction({ ...currentTransaction, paymentMethod: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-700 dark:text-dark-300 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                  >
                    <option value="cash">Cash</option>
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </div>
              </div>

              {/* Category & Date */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Category *</label>
                  <select
                    required
                    value={typeof currentTransaction.category === 'object' ? currentTransaction.category?._id || '' : currentTransaction.category}
                    onChange={(e) => setCurrentTransaction({ ...currentTransaction, category: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-white dark:bg-dark-900 text-slate-700 dark:text-dark-300 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10"
                  >
                    <option value="">Select Category</option>
                    {categories
                      .filter(c => c.type === currentTransaction.type)
                      .map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Transaction Date</label>
                  <input
                    type="date"
                    value={currentTransaction.date}
                    onChange={(e) => setCurrentTransaction({ ...currentTransaction, date: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all text-slate-700 dark:text-dark-300"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">Notes (Optional)</label>
                <textarea
                  rows="2"
                  value={currentTransaction.notes || ''}
                  onChange={(e) => setCurrentTransaction({ ...currentTransaction, notes: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-dark-800 bg-transparent outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/10 transition-all resize-none"
                />
              </div>

              {/* Submit Button */}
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
                  <span>Save Changes</span>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default Transactions;
