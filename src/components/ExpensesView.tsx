import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Plus,
  Trash2,
  Search,
  Calendar,
  TrendingUp,
  Coins,
  CheckCircle2,
  Tag,
  Sparkles,
  Download,
  Filter
} from 'lucide-react';
import { DailyExpenseItem } from '../types';

export default function ExpensesView() {
  // Load expenses from local storage or set defaults
  const [expenses, setExpenses] = useState<DailyExpenseItem[]>(() => {
    const saved = localStorage.getItem('samiksha_daily_expenses');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse daily expenses', e);
      }
    }
    // Pre-populate with realistic operational defaults
    return [
      { id: 'exp-1', name: 'Delivery Van Fuel Refill', amount: 1500, date: new Date().toISOString().split('T')[0] },
      { id: 'exp-2', name: 'Staff Tea & Refreshments', amount: 240, date: new Date().toISOString().split('T')[0] },
      { id: 'exp-3', name: 'Office Stationery & Invoice Books', amount: 450, date: new Date().toISOString().split('T')[0] }
    ];
  });

  // Save to localStorage whenever expenses change
  useEffect(() => {
    localStorage.setItem('samiksha_daily_expenses', JSON.stringify(expenses));
  }, [expenses]);

  // Form states
  const [expenseName, setExpenseName] = useState('');
  const [expenseAmount, setExpenseAmount] = useState<number | ''>('');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifSuccess, setNotifSuccess] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // Filtered array
  const filteredExpenses = expenses.filter(exp =>
    exp.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Aggregated calculations
  const totalExpenses = filteredExpenses.reduce((sum, item) => sum + item.amount, 0);
  const averageExpense = filteredExpenses.length > 0 ? Math.round(totalExpenses / filteredExpenses.length) : 0;
  const maxExpense = filteredExpenses.length > 0 ? Math.max(...filteredExpenses.map(e => e.amount)) : 0;

  // Add new expense handler
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseName.trim() || !expenseAmount || expenseAmount <= 0) return;

    const newExpense: DailyExpenseItem = {
      id: `exp-${Date.now()}`,
      name: expenseName.trim(),
      amount: Number(expenseAmount),
      date: expenseDate || new Date().toISOString().split('T')[0]
    };

    setExpenses(prev => [newExpense, ...prev]);
    setExpenseName('');
    setExpenseAmount('');
    setNotifSuccess(true);
    setTimeout(() => setNotifSuccess(false), 3000);
  };

  // Delete handler
  const handleDeleteExpense = (id: string) => {
    setDeleteTargetId(id);
  };

  const confirmDeleteExpense = () => {
    if (deleteTargetId) {
      setExpenses(prev => prev.filter(exp => exp.id !== deleteTargetId));
      setDeleteTargetId(null);
    }
  };

  // Pre-fill categories helper
  const handleQuickPreFill = (name: string, defaultAmount: number) => {
    setExpenseName(name);
    setExpenseAmount(defaultAmount);
  };

  // CSV Export helper
  const handleExportCSV = () => {
    if (expenses.length === 0) {
      alert('No expense entries to export.');
      return;
    }
    const headers = 'ID,Expense Item Name,Amount (INR),Date\n';
    const rows = expenses.map(e => `"${e.id}","${e.name.replace(/"/g, '""')}",${e.amount},"${e.date}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `samiksha_daily_expenses_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-20 text-left animate-fade-in">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2.5 bg-teal-500/10 text-teal-700 rounded-2xl">
              <Wallet className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">Daily Expense Ledger</h2>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex-1 md:flex-initial h-10 px-4 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {/* SUCCESS BANNER */}
      {notifSuccess && (
        <div className="bg-teal-50 border border-teal-200 p-3.5 rounded-2xl flex items-center gap-2.5 text-teal-800 text-xs font-bold animate-fade-in">
          <CheckCircle2 className="w-4.5 h-4.5 text-teal-600" />
          <span>New expense entry registered successfully and persisted locally.</span>
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Total Outflow Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10 pointer-events-none">
            <Wallet className="w-32 h-32 text-teal-600" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Ledger Outflow</span>
            <span className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">₹{totalExpenses.toLocaleString()}</h4>
            <div className="flex items-center justify-between mt-1 text-xs font-bold text-teal-600">
              <span>{filteredExpenses.length} distinct items logged</span>
              <span>Overall outflow</span>
            </div>
          </div>
        </div>

        {/* Average Expense Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10 pointer-events-none">
            <Coins className="w-32 h-32 text-indigo-600" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average Ticket Cost</span>
            <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
              <Coins className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">₹{averageExpense.toLocaleString()}</h4>
            <div className="flex items-center justify-between mt-1 text-xs font-bold text-indigo-600">
              <span>Per registered operational entry</span>
              <span>Current average</span>
            </div>
          </div>
        </div>

        {/* Highest Ticket Outflow Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs relative overflow-hidden">
          <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10 pointer-events-none">
            <Sparkles className="w-32 h-32 text-slate-400" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1">
              Peak Transaction Cost
            </span>
            <span className="p-1.5 bg-slate-100 text-slate-700 rounded-lg">
              <Filter className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black tracking-tight text-slate-800">₹{maxExpense.toLocaleString()}</h4>
            <div className="flex items-center justify-between mt-1 text-xs font-bold text-slate-500">
              <span>Highest ticket outflow today</span>
              <span>Scale benchmark</span>
            </div>
          </div>
        </div>

      </div>

      {/* Main Grid for Two-Column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Form & Category Tags (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-6">
            <div>
              <h3 className="text-base font-black text-slate-800 tracking-tight">Register New Expense</h3>
            </div>

            {/* QUICK PRE-FILL SUGGESTIONS */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Tag className="w-3 h-3 text-slate-400" /> Quick Pre-fill Categories
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Fuel ⛽', name: 'Delivery Van Fuel Refill', amt: 1200 },
                  { label: 'Tea/Lunch ☕', name: 'Staff Tea & Snacks', amt: 180 },
                  { label: 'Stationery 📝', name: 'Office Printer Billbooks', amt: 350 },
                  { label: 'Courier 📦', name: 'Courier Dispatch Outflow', amt: 120 },
                  { label: 'Repairs 🛠️', name: 'Warehouse Maintainance', amt: 850 }
                ].map((tag) => (
                  <button
                    key={tag.name}
                    type="button"
                    onClick={() => handleQuickPreFill(tag.name, tag.amt)}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-800 hover:border-slate-300 transition-all cursor-pointer"
                  >
                    {tag.label}
                  </button>
                ))}
              </div>
            </div>

            {/* EXPENSE FORM */}
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Expense Item Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Printer Cartridge Replacement"
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-xs font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Amount (₹)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">₹</span>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="Amount"
                      value={expenseAmount}
                      onChange={(e) => setExpenseAmount(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full h-11 pl-6 pr-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-xs font-semibold text-right font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Outflow Date</label>
                  <input
                    type="date"
                    required
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-xs font-semibold font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Record Outflow</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Searchable Excel-Style Datagrid (7 columns) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Search registry bar */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search logged expense item by description..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-xs font-semibold"
              />
            </div>
            
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 self-end">
              <span>Active Ledger Code:</span>
              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[10px]">samiksha_outflow</span>
            </div>
          </div>

          {/* EXCEL-STYLE ROWS AND COLUMNS DATAGRID */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f1f5f9] text-[#475569] border-b border-[#e2e8f0]">
                    <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs text-[#475569]">Expense Item / Description</th>
                    <th className="px-5 py-4 font-bold uppercase tracking-wider text-center border border-slate-200/50 w-36 text-xs text-[#475569]">Outflow Date</th>
                    <th className="px-5 py-4 font-bold uppercase tracking-wider text-right border border-slate-200/50 bg-[#f8fafc] w-44 text-xs text-[#475569]">Amount Outflow (₹)</th>
                    <th className="px-3 py-4 text-center border border-slate-200/50 w-16 text-xs text-[#475569]">Action</th>
                  </tr>
                </thead>
                
                <tbody className="divide-y divide-slate-150 bg-white">
                  {filteredExpenses.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-5 py-12 text-center text-slate-400 font-bold text-xs">
                        No matching expense registry lines found.
                      </td>
                    </tr>
                  ) : (
                    filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-5 py-3.5 border border-slate-200 font-extrabold text-slate-800 text-[13px]">
                          {exp.name}
                        </td>
                        <td className="px-5 py-3.5 border border-slate-200 text-center font-mono font-bold text-slate-500">
                          {exp.date}
                        </td>
                        <td className="px-5 py-3.5 border border-slate-200 bg-slate-50 text-right font-bold text-slate-800 font-mono text-[13px]">
                          ₹{exp.amount.toLocaleString()}
                        </td>
                        <td className="px-3 py-3.5 border border-slate-200 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteExpense(exp.id)}
                            className="p-1.5 text-slate-300 hover:text-red-600 hover:bg-slate-50 rounded-lg transition-all cursor-pointer"
                            title="Discard registry entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}

                  {/* DYNAMIC SUMMARIZED BOTTOM LINE */}
                  {filteredExpenses.length > 0 && (
                    <tr className="bg-slate-100/95 font-extrabold text-slate-900 border-t-2 border-slate-300">
                      <td className="px-5 py-4 border border-slate-200 text-slate-900 uppercase tracking-wider text-[11px] font-black">
                        Grand Total Ledger
                      </td>
                      <td className="px-5 py-4 border border-slate-200 text-center text-slate-400 font-bold uppercase text-[10px]">
                        {filteredExpenses.length} entries
                      </td>
                      <td className="px-5 py-4 border border-slate-200 bg-slate-50 text-slate-800 text-right text-sm font-black font-mono">
                        ₹{totalExpenses.toLocaleString()}
                      </td>
                      <td className="px-3 py-4 border border-slate-200 bg-slate-50"></td>
                    </tr>
                  )}

                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>

      {/* CONFIRM DELETE MODAL */}
      {deleteTargetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full border border-slate-200 shadow-xl space-y-4 text-center">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-700">
              <Trash2 className="w-6 h-6" />
            </div>
            
            <div className="space-y-1.5">
              <h4 className="text-base font-black text-slate-800">Confirm Deletion</h4>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Are you sure you want to delete this expense registry entry? This action cannot be undone.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="h-10 border border-slate-200 hover:bg-slate-50 text-slate-600 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteExpense}
                className="h-10 bg-slate-850 hover:bg-slate-900 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer shadow-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
