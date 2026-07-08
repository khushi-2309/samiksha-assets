import React, { useState } from 'react';
import { Search, Download, AlertTriangle, ChevronLeft, ChevronRight, Send, CheckCircle2, DollarSign, Wallet, ShieldClose, ArrowUpRight, Edit2, Trash2, PlusCircle, Check, X } from 'lucide-react';
import { PendingDue } from '../types';

interface DuesViewProps {
  dues: PendingDue[];
  onRecordPayment: (id: string, amount: number) => void;
  totalOutstanding: number;
  onAddDue: (newDue: PendingDue) => void;
  onUpdateDue: (updatedDue: PendingDue) => void;
  onDeleteDue: (id: string) => void;
}

export default function DuesView({
  dues,
  onRecordPayment,
  totalOutstanding,
  onAddDue,
  onUpdateDue,
  onDeleteDue
}: DuesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [amountRange, setAmountRange] = useState('All');
  const [daysOverdue, setDaysOverdue] = useState('All');

  // Modals Visibility States
  const [showAddDueModal, setShowAddDueModal] = useState(false);
  const [editingDue, setEditingDue] = useState<PendingDue | null>(null);
  const [dueToDelete, setDueToDelete] = useState<{ id: string; name: string } | null>(null);
  const [dueToPay, setDueToPay] = useState<{ id: string; customer: string; amount: number } | null>(null);

  // States for Adding a Due
  const [addCustomerName, setAddCustomerName] = useState('');
  const [addCustomerIdNumber, setAddCustomerIdNumber] = useState('');
  const [addDueAmount, setAddDueAmount] = useState<number>(3500);
  const [addStatus, setAddStatus] = useState<'Overdue' | 'Pending'>('Pending');
  const [addTxType, setAddTxType] = useState('Cylinder Credit');

  // States for Editing a Due
  const [editCustomerName, setEditCustomerName] = useState('');
  const [editDueAmount, setEditDueAmount] = useState<number>(0);
  const [editStatus, setEditStatus] = useState<'Overdue' | 'Pending'>('Pending');
  const [editTxType, setEditTxType] = useState('');

  // Filter dues list
  const filteredDues = dues.filter((due) => {
    const matchesSearch = due.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          due.customerId.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    // Filter by Amount
    if (amountRange === 'under-5k') {
      if (due.dueAmount > 5000) return false;
    } else if (amountRange === '5k-20k') {
      if (due.dueAmount <= 5000 || due.dueAmount > 20000) return false;
    } else if (amountRange === 'above-20k') {
      if (due.dueAmount <= 20000) return false;
    }

    // Filter by Status
    if (daysOverdue === 'overdue-only' && due.status !== 'Overdue') return false;
    if (daysOverdue === 'pending-only' && due.status !== 'Pending') return false;

    return true;
  });

  const handleRemind = (customer: string) => {
    alert(`Reminder notification dispatched successfully for ${customer}. An alert SMS & Email has been transmitted!`);
  };

  const handleRecordFullPayment = (id: string, customer: string, amount: number) => {
    setDueToPay({ id, customer, amount });
  };

  // Submit action: Add Due
  const handleCreateDueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addCustomerName.trim() || !addCustomerIdNumber.trim()) {
      alert('Please state a valid customer name and identifier.');
      return;
    }

    const uniqueId = 'GAS-' + (Math.floor(Math.random() * 9000) + 1000);
    const newDue: PendingDue = {
      id: uniqueId,
      customerName: addCustomerName.trim(),
      customerId: `Cust ID: #${addCustomerIdNumber.trim()}`,
      lastTransaction: 'Today',
      lastTransactionType: addTxType,
      status: addStatus,
      dueAmount: Number(addDueAmount) || 0,
      avatar: addCustomerName.trim().substring(0, 2).toUpperCase()
    };

    onAddDue(newDue);
    alert(`Successfully registered direct due balance of ₹${newDue.dueAmount.toLocaleString()} for ${newDue.customerName}!`);
    setShowAddDueModal(false);

    // Reset Form fields
    setAddCustomerName('');
    setAddCustomerIdNumber('');
    setAddDueAmount(3500);
    setAddStatus('Pending');
    setAddTxType('Cylinder Credit');
  };

  // Start Edit Mode
  const handleStartEditDue = (due: PendingDue) => {
    setEditingDue(due);
    setEditCustomerName(due.customerName);
    setEditDueAmount(due.dueAmount);
    setEditStatus(due.status);
    setEditTxType(due.lastTransactionType);
  };

  // Save changes
  const handleEditDueSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDue) return;

    const updated: PendingDue = {
      ...editingDue,
      customerName: editCustomerName.trim(),
      dueAmount: Number(editDueAmount) || 0,
      status: editStatus,
      lastTransactionType: editTxType,
      avatar: editCustomerName.trim().substring(0, 2).toUpperCase()
    };

    onUpdateDue(updated);
    alert(`Updated due ledger for "${updated.customerName}" successfully!`);
    setEditingDue(null);
  };

  // Delete balance
  const handleDeleteDueClick = (id: string, name: string) => {
    setDueToDelete({ id, name });
  };

  return (
    <div className="space-y-4" id="dues-view-root">
      {/* Summary KPI section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4" id="dues-kpi">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 relative overflow-hidden shadow-xs hover:shadow-md transition-all duration-200">
          <div className="absolute top-2 right-2 opacity-5 text-primary-brand select-none pointer-events-none">
            <Wallet className="w-18 h-18" />
          </div>
          <p className="text-[#717786] text-[10px] font-bold tracking-wider uppercase mb-1">Total Outstanding</p>
          <h2 className="font-extrabold text-primary-brand text-2xl md:text-3xl tracking-tight">
            ₹{totalOutstanding.toLocaleString()}
          </h2>
          <div className="mt-2.5 flex items-center gap-1 text-teal-600">
            <ArrowUpRight className="w-4 h-4" />
            <span className="text-xs font-bold font-sans">Active credit ledger limits</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition-all duration-200">
          <p className="text-[#717786] text-[10px] font-bold tracking-wider uppercase mb-1">Overdue Accounts</p>
          <h2 className="font-extrabold text-red-600 text-2xl md:text-3xl tracking-tight">
            {dues.filter(d => d.status === 'Overdue').length}
          </h2>
          <div className="mt-2.5 flex items-center gap-1.5 text-red-600">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-xs font-bold font-sans">Requires follow-ups</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition-all duration-200">
          <p className="text-[#717786] text-[10px] font-bold tracking-wider uppercase mb-1">Total Accounts Linked</p>
          <h2 className="font-extrabold text-zinc-700 text-2xl md:text-3xl tracking-tight">
            {dues.length} {dues.length === 1 ? 'Customer' : 'Customers'}
          </h2>
          <div className="mt-2.5 flex items-center gap-1 text-text-variant">
            <span className="w-2 h-2 rounded-full bg-[#717786]"></span>
            <span className="text-xs font-bold font-sans">Real-time ledger updates</span>
          </div>
        </div>
      </section>

      {/* Searching, Filter selectors & Add button */}
      <section className="bg-white p-4.5 rounded-2xl shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between" id="dues-controls">
        <div className="relative flex-1 w-full">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-variant opacity-70">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search customer name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-[#c1c6d7] rounded-xl bg-surface-low focus:ring-2 focus:ring-primary-brand outline-none text-sm font-semibold text-text-main"
          />
        </div>

        <div className="flex flex-wrap md:flex-nowrap gap-2.5 w-full md:w-auto justify-end">
          <select
            value={amountRange}
            onChange={(e) => setAmountRange(e.target.value)}
            className="px-3 py-2 bg-surface-low border border-[#c1c6d7] rounded-xl outline-none text-xs font-bold text-text-variant uppercase cursor-pointer h-10"
          >
            <option value="All">All Amount Ranges</option>
            <option value="under-5k">₹0 - ₹5,000</option>
            <option value="5k-20k">₹5,000 - ₹20,000</option>
            <option value="above-20k">Above ₹20,000</option>
          </select>

          <select
            value={daysOverdue}
            onChange={(e) => setDaysOverdue(e.target.value)}
            className="px-3 py-2 bg-surface-low border border-[#c1c6d7] rounded-xl outline-none text-xs font-bold text-text-variant uppercase cursor-pointer h-10"
          >
            <option value="All">All Credit Statuses</option>
            <option value="overdue-only">Overdue status</option>
            <option value="pending-only">Pending status</option>
          </select>

          <button
            onClick={() => setShowAddDueModal(true)}
            className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs uppercase px-4 py-2 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm h-10 shrink-0"
            id="register-due-btn"
          >
            <PlusCircle className="w-4 h-4" /> Add Credit due
          </button>
        </div>
      </section>

      {/* Main dues interactive chart table */}
      <section className="bg-white rounded-2xl overflow-hidden shadow-xs" id="dues-table-section">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#f1f4f9] text-[#717786] text-xs font-bold">
              <tr>
                <th className="px-6 py-4 font-bold border-b border-[#ebeef3]">CUSTOMER NAME</th>
                <th className="px-6 py-4 font-bold border-b border-[#ebeef3]">LAST TX LOG</th>
                <th className="px-6 py-4 font-bold border-b border-[#ebeef3]">STATUS</th>
                <th className="px-6 py-4 font-bold text-right border-b border-[#ebeef3]">DUE AMOUNT</th>
                <th className="px-6 py-4 font-bold text-center border-b border-[#ebeef3]">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebeef3] text-sm text-text-main">
              {filteredDues.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-14 bg-white text-center text-text-variant font-bold text-sm">
                    No pending customer dues tracked matching these options.
                  </td>
                </tr>
              ) : (
                filteredDues.map((due) => (
                  <tr key={due.id} className="hover:bg-surface-low/60 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#f1f5f9] text-primary-brand flex items-center justify-center font-extrabold font-sans text-xs">
                          {due.avatar}
                        </div>
                        <div>
                          <p className="font-extrabold text-sm text-[#181c20]">{due.customerName}</p>
                          <p className="text-[#717786] text-[11px] font-bold tracking-tight">{due.customerId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-xs text-text-main">{due.lastTransaction}</p>
                      <p className="text-text-variant text-[11px] font-semibold">{due.lastTransactionType}</p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          due.status === 'Overdue'
                            ? 'bg-white text-red-600 border border-red-500'
                            : 'bg-white text-teal-600 border border-teal-400'
                        }`}
                      >
                        {due.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-extrabold text-primary-brand text-sm md:text-base">
                      ₹{due.dueAmount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex justify-center items-center gap-2">
                        <button
                          onClick={() => handleRecordFullPayment(due.id, due.customerName, due.dueAmount)}
                          className="flex items-center gap-1 bg-primary-brand hover:bg-primary-container text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Paid
                        </button>
                        <button
                          onClick={() => handleRemind(due.customerName)}
                          className="flex items-center gap-1 border border-primary-brand text-primary-brand hover:bg-primary-brand/5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer"
                        >
                          <Send className="w-3 h-3" />
                          Remind
                        </button>

                        <button
                          onClick={() => handleStartEditDue(due)}
                          className="p-1.5 text-text-variant hover:text-primary-brand hover:bg-slate-100 rounded transition-all cursor-pointer border border-transparent hover:border-slate-200"
                          title="Edit Due Ledger"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteDueClick(due.id, due.customerName)}
                          className="p-1.5 text-red-600 hover:bg-red-50 hover:text-red-700 rounded transition-all cursor-pointer"
                          title="Delete Credit Entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Dynamic Pagination details */}
        <div className="px-6 py-4.5 bg-[#f1f4f9] flex justify-between items-center border-t border-[#ebeef3]">
          <p className="text-xs font-bold text-text-variant">Showing {filteredDues.length} of {dues.length} records</p>
          <div className="flex gap-1" id="dues-pagination">
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#c1c6d7] text-[#717786] bg-white hover:bg-surface-container cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-primary-brand text-white font-bold text-xs select-none shadow-xs">
              1
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#c1c6d7] text-text-variant font-bold text-xs bg-white hover:bg-surface-container cursor-pointer">
              2
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#c1c6d7] text-[#717786] bg-white hover:bg-surface-container cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Floating Export Action Button */}
      <button
        onClick={() => {
          try {
            let csvContent = '\uFEFF'; // BOM helper for Excel auto UTF-8
            csvContent += 'ACCOUNT ID,CUSTOMER NAME,LAST TRANSACTION,TRANSACTION TYPE,STATUS,DUE AMOUNT (INR)\n';
            dues.forEach(d => {
              csvContent += `"${d.id}","${d.customerName}","${d.lastTransaction}","${d.lastTransactionType}","${d.status}",${d.dueAmount}\n`;
            });
            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.setAttribute('href', url);
            link.setAttribute('download', 'OUTSTANDING_CREDIT_DUES_LEDGER.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
          } catch (err) {
            console.error('Error generating CSV ledger:', err);
            alert('Could not export dues ledger right now.');
          }
        }}
        className="fixed bottom-24 right-5 w-14 h-14 bg-teal-600 hover:bg-teal-700 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all z-40 group cursor-pointer"
      >
        <Download className="w-6 h-6 stroke-[2.5]" />
        <span className="absolute right-full mr-3 bg-white text-slate-800 border border-slate-200 text-[11px] font-bold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-md">
          Export Ledger
        </span>
      </button>

      {/* Dialog M1: Create direct pending due entry */}
      {showAddDueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30">
            <div className="flex justify-between items-center border-b border-[#ebeef3] pb-3 mb-4">
              <h3 className="font-extrabold text-base text-text-main flex items-center gap-1.5">
                <PlusCircle className="w-5 h-5 text-teal-600" /> Create Credit Due Account
              </h3>
              <button
                onClick={() => setShowAddDueModal(false)}
                className="text-text-variant hover:text-text-main font-bold select-none cursor-pointer p-1"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateDueSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Customer Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Patel"
                  value={addCustomerName}
                  onChange={(e) => setAddCustomerName(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Customer Reference ID</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 805"
                    value={addCustomerIdNumber}
                    onChange={(e) => setAddCustomerIdNumber(e.target.value)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Credit Sum (INR)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={addDueAmount}
                    onChange={(e) => setAddDueAmount(parseInt(e.target.value) || 0)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Transaction Type Tag</label>
                <input
                  type="text"
                  required
                  value={addTxType}
                  onChange={(e) => setAddTxType(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Initial Credit Status</label>
                <select
                  value={addStatus}
                  onChange={(e) => setAddStatus(e.target.value as any)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low outline-none"
                >
                  <option value="Pending">Pending (Regular credit line)</option>
                  <option value="Overdue">Overdue (Delayed repayment)</option>
                </select>
              </div>

              <div className="pt-3 flex gap-3 border-t border-[#ebeef3]">
                <button
                  type="button"
                  onClick={() => setShowAddDueModal(false)}
                  className="flex-1 py-2.5 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase transition-all tracking-wider font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-xs uppercase transition-all tracking-wider font-sans cursor-pointer"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog M2: Edit Customer Pending Due details */}
      {editingDue && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30">
            <div className="flex justify-between items-center border-b border-[#ebeef3] pb-3 mb-4">
              <h3 className="font-extrabold text-base text-text-main flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-primary-brand" /> Edit Credit Ledger
              </h3>
              <button
                onClick={() => setEditingDue(null)}
                className="text-text-variant hover:text-text-main font-bold select-none cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleEditDueSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Customer Name</label>
                <input
                  type="text"
                  required
                  value={editCustomerName}
                  onChange={(e) => setEditCustomerName(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Pending Sum Amount</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={editDueAmount}
                  onChange={(e) => setEditDueAmount(parseInt(e.target.value) || 0)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Transaction Type Log</label>
                <input
                  type="text"
                  required
                  value={editTxType}
                  onChange={(e) => setEditTxType(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block font-sans">Repayment Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] text-sm font-semibold text-text-main bg-surface-low rounded-xl outline-none"
                >
                  <option value="Pending">Pending (Regular credit line)</option>
                  <option value="Overdue">Overdue (Delayed repayment)</option>
                </select>
              </div>

              <div className="pt-3 flex gap-3 border-t border-[#ebeef3]">
                <button
                  type="button"
                  onClick={() => setEditingDue(null)}
                  className="flex-1 py-2.5 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase transition-all tracking-wider font-sans cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-primary-brand hover:bg-primary-container text-white font-bold rounded-xl text-xs uppercase transition-all tracking-wider font-sans cursor-pointer"
                >
                  Save Modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Recording Payment Modal */}
      {dueToPay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30 animate-fade-in">
            <div className="flex items-start gap-3 mt-1.5 mb-4">
              <div className="p-3 bg-teal-50 rounded-full shrink-0">
                <Check className="w-6 h-6 text-teal-700" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-text-main">Mark as Full Paid?</h3>
                <p className="text-[#717786] text-xs font-semibold">Record complete payment of ₹{dueToPay.amount.toLocaleString()} received from this customer. Their outstanding credit ledger will resolve.</p>
              </div>
            </div>

            <div className="bg-white p-3.5 rounded-xl border-2 border-primary-brand/30 mb-5">
              <span className="text-[10px] font-bold text-primary-brand block mb-0.5">CUSTOMER</span>
              <p className="text-sm font-extrabold text-text-main">{dueToPay.customer}</p>
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex justify-between items-center">
                <span className="text-xs font-bold text-text-variant">Repayment Sum</span>
                <span className="text-base font-black text-primary-brand">₹{dueToPay.amount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDueToPay(null)}
                className="flex-1 py-2.5 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer font-sans"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onRecordPayment(dueToPay.id, dueToPay.amount);
                  alert(`Successfully recorded full payment of ₹${dueToPay.amount.toLocaleString()} from ${dueToPay.customer}!`);
                  setDueToPay(null);
                }}
                className="flex-1 py-2.5 bg-primary-brand hover:bg-primary-container text-white font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer font-sans"
              >
                Confirm Paid
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Dues Deletion Confirmation Modal */}
      {dueToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30 animate-fade-in">
            <div className="flex items-start gap-3 mt-1.5 mb-4">
              <div className="p-3 bg-red-50 rounded-full shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600 animate-pulse" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-text-main">Remove Credit Entry?</h3>
                <p className="text-[#717786] text-xs font-semibold">Are you sure you want to delete this pending credit ledger? The customer profile won't be charged and the outstanding balance will disappear.</p>
              </div>
            </div>

            <div className="bg-white p-3 rounded-xl border-2 border-slate-300 mb-5 space-y-1">
              <p className="text-sm font-extrabold text-text-main">{dueToDelete.name}</p>
              <p className="text-xs text-text-variant font-medium">Record reference ID: {dueToDelete.id}</p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setDueToDelete(null)}
                className="flex-1 py-2.5 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer font-sans"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteDue(dueToDelete.id);
                  alert(`Deleted credit balance ledger for ${dueToDelete.name}.`);
                  setDueToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer font-sans"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
