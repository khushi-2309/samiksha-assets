/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { BarChart3, Home, Database, Receipt, User, Bell, LogOut, FileText, Users, DollarSign, ShoppingBag, Wallet } from 'lucide-react';
import { CylinderAsset, Transaction, StaffMember, ExportedReport, PendingDue, CylinderType, ProfileState, AccessoryItem } from './types';
import {
  INITIAL_CYLINDERS,
  INITIAL_TRANSACTIONS,
  INITIAL_STAFF,
  INITIAL_DUES,
  INITIAL_REPORTS
} from './data';

// Import Views
import DashboardView from './components/DashboardView';
import InventoryView from './components/InventoryView';
import SalesView from './components/SalesView';
import DuesView from './components/DuesView';
import StaffView from './components/StaffView';
import ReportsView from './components/ReportsView';
import ProfileView from './components/ProfileView';
import AccessoriesView from './components/AccessoriesView';
import ExpensesView from './components/ExpensesView';
import LoginView from './components/LoginView';

export default function App() {
  const apiFetch = async (url: string, options: any = {}) => {
    const token = localStorage.getItem('samiksha_token');
    const headers = { ...options.headers };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(url, { ...options, headers });
    if ((res.status === 401 || res.status === 403) && token !== 'demo-token') {
      localStorage.removeItem('samiksha_token');
      setRole(null);
    }
    return res;
  };

  // Login State
  const [role, setRole] = useState<'owner' | 'staff' | null>(() => {
    const saved = localStorage.getItem('samiksha_role');
    return saved ? (saved as 'owner' | 'staff') : null;
  });

  // Current Screen / Tab
  const [activeTab, setActiveTab] = useState<'home' | 'inventory' | 'sales' | 'dues' | 'staff' | 'reports' | 'profile' | 'accessories' | 'expenses'>(() => {
    const saved = localStorage.getItem('samiksha_active_tab');
    return saved ? (saved as any) : 'home';
  });

  // Database States (now driven by API)
  const [cylinders, setCylinders] = useState<CylinderAsset[]>(INITIAL_CYLINDERS);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [dues, setDues] = useState<PendingDue[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [reports, setReports] = useState<ExportedReport[]>([]);
  const [restockLogs, setRestockLogs] = useState<any[]>([]);

  const [profile, setProfile] = useState<ProfileState | null>(() => {
    const saved = localStorage.getItem('samiksha_profile_info');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return {
      name: 'Khushi Sethi',
      email: 'khushisethi2309@gmail.com',
      phone: '+91 94123 45678',
      companyName: 'Samiksha Assets Corporation'
    };
  });

  const [accessories, setAccessories] = useState<AccessoryItem[]>([]);

  // Fetch all initial data from backend API
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [cylRes, txRes, dueRes, staffRes, repRes, restockRes, accRes] = await Promise.all([
          apiFetch('/api/cylinders'),
          apiFetch('/api/transactions'),
          apiFetch('/api/dues'),
          apiFetch('/api/staff'),
          apiFetch('/api/reports'),
          apiFetch('/api/restock'),
          apiFetch('/api/accessories')
        ]);
        const [cyls, txs, dues, staffs, reps, restocks, accs] = await Promise.all([
          cylRes.json(), txRes.json(), dueRes.json(), staffRes.json(), repRes.json(), restockRes.json(), accRes.json()
        ]);
        if (Array.isArray(cyls) && cyls.length > 0) setCylinders(cyls);
        if (Array.isArray(txs)) setTransactions(txs);
        if (Array.isArray(dues)) setDues(dues);
        if (Array.isArray(staffs)) setStaff(staffs);
        if (Array.isArray(reps)) setReports(reps);
        if (Array.isArray(restocks)) setRestockLogs(restocks);
        if (Array.isArray(accs)) setAccessories(accs);
      } catch (err) {
        console.error("Failed to fetch initial data from backend", err);
      }
    };
    fetchAll();
  }, []);


  const [showNotifications, setShowNotifications] = useState(false);

  // Sync session state to local storage on changes
  useEffect(() => {
    if (role) {
      localStorage.setItem('samiksha_role', role);
    } else {
      localStorage.removeItem('samiksha_role');
    }
  }, [role]);

  useEffect(() => {
    localStorage.setItem('samiksha_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (profile) {
      localStorage.setItem('samiksha_profile_info', JSON.stringify(profile));
    } else {
      localStorage.removeItem('samiksha_profile_info');
    }
  }, [profile]);

  // Live Calculations
  const totalOutstanding = dues.reduce((acc, d) => acc + d.dueAmount, 0);
  const totalTodaySales = transactions
    .filter((t) => t.date.includes('Today'))
    .reduce((acc, t) => acc + t.amount, 0);

  // Core Actions
  const handleLogin = (selectedRole: 'owner' | 'staff', token?: string) => {
    setRole(selectedRole);
    setActiveTab('home');
    if (token) localStorage.setItem('samiksha_token', token);
  };

  const handleLogout = () => {
    setRole(null);
    localStorage.removeItem('samiksha_token');
  };

  // Restock action (increments filled count, decrements empty optionally as part of recycling)
  const handleRestock = async (cylinderId: string, amount: number) => {
    const cyl = cylinders.find(c => c.id === cylinderId);
    if (!cyl) return;
    
    const newFilled = cyl.filled + amount;
    const newEmpty = Math.max(0, cyl.empty - amount);
    const updatedCyl = {
        ...cyl,
        filled: newFilled,
        empty: newEmpty,
        capacity: Math.min(100, Math.round((newFilled / ((newFilled + newEmpty) || 1)) * 100)),
        status: newFilled < 50 ? 'LOW STOCK' : 'ACTIVE'
    };

    await apiFetch('/api/cylinders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedCyl) });
    setCylinders((old) => old.map((c) => (c.id === cylinderId ? updatedCyl : c)));
  };

  // Add outward sale transaction
  const handleAddTransaction = async (newTx: Omit<Transaction, 'id' | 'date'>) => {
    if (newTx.itemCategory === 'accessory') {
      const acc = accessories.find(a => a.id === newTx.type);
      if (acc) {
        const updatedAcc = {
          ...acc,
          qtyOnline: newTx.paymentMethod === 'UPI' ? Math.max(0, acc.qtyOnline - newTx.quantity) : acc.qtyOnline,
          qtyOffline: newTx.paymentMethod !== 'UPI' ? Math.max(0, acc.qtyOffline - newTx.quantity) : acc.qtyOffline
        };
        await apiFetch('/api/accessories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedAcc) });
        setAccessories((old) => old.map((a) => (a.id === newTx.type ? updatedAcc : a)));
      }
    } else {
      const cyl = cylinders.find(c => c.id === newTx.type);
      if (cyl) {
        const newFilled = Math.max(0, cyl.filled - newTx.quantity);
        const newEmpty = cyl.empty + newTx.quantity;
        const updatedCyl = {
            ...cyl,
            filled: newFilled,
            empty: newEmpty,
            capacity: Math.round((newFilled / ((newFilled + newEmpty) || 1)) * 100),
            status: newFilled < 50 ? 'LOW STOCK' : 'ACTIVE'
        };
        await apiFetch('/api/cylinders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedCyl) });
        setCylinders((old) => old.map((c) => (c.id === newTx.type ? updatedCyl : c)));
      }
    }

    const txId = 'TX-' + (Math.floor(Math.random() * 9000) + 1000);
    const dateStr = 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const transaction: Transaction = {
      ...newTx,
      id: txId,
      date: dateStr
    };

    await apiFetch('/api/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(transaction) });
    setTransactions((old) => [transaction, ...old]);

    // If pending payment method, log it to dues list as well
    if (newTx.paymentMethod === 'Pending') {
      const dueId = 'GAS-' + transaction.customerId;
      const dueItem: PendingDue = {
        id: dueId,
        customerName: newTx.customerName,
        customerId: `Cust ID: #${dueId}`,
        lastTransaction: 'Today',
        lastTransactionType: newTx.itemCategory === 'accessory' ? 'Accessory Credit' : 'Cylinder Credit',
        status: 'Pending',
        dueAmount: newTx.amount,
        avatar: newTx.customerName.substring(0, 2).toUpperCase()
      };
      await apiFetch('/api/dues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dueItem) });
      setDues((old) => [dueItem, ...old]);
    }
  };

  // Record payment from pending dues
  const handleRecordPayment = async (id: string, amount: number) => {
    await apiFetch(`/api/dues/${id}`, { method: 'DELETE' });
    setDues((old) => old.filter((d) => d.id !== id));
    
    // Simulate updating today's sales statistics when payment received
    const mockTx: Transaction = {
      id: 'TX-' + Math.floor(Math.random() * 9000),
      customerName: dues.find((d) => d.id === id)?.customerName || 'Customer Payment',
      customerId: id.replace('GAS-', ''),
      type: '4',
      quantity: 1,
      amount: amount,
      paymentMethod: 'UPI',
      date: 'Today, Paid Dues'
    };
    await apiFetch('/api/transactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(mockTx) });
    setTransactions((old) => [mockTx, ...old]);
  };

  // Add staff member
  const handleAddStaffMember = async (newStaff: Omit<StaffMember, 'id'>) => {
    const id = 'ST-' + (staff.length + 1).toString().padStart(3, '0');
    const member = { ...newStaff, id };
    await apiFetch('/api/staff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(member) });
    setStaff((old) => [...old, member]);
  };

  // Toggle staff status
  const handleToggleStaffStatus = async (id: string) => {
    const member = staff.find(s => s.id === id);
    if (!member) return;
    const newStatus = member.status === 'Inactive' ? 'Online' : 'Inactive';
    const newLastActive = newStatus === 'Online' ? 'Just now' : 'Deactivated';
    const updatedMember = { ...member, status: newStatus, lastActive: newLastActive };
    await apiFetch('/api/staff', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedMember) });
    
    setStaff((old) => old.map((s) => (s.id === id ? updatedMember : s)));
  };

  // Delete staff member
  const handleDeleteStaffMember = async (id: string) => {
    await apiFetch(`/api/staff/${id}`, { method: 'DELETE' });
    setStaff((old) => old.filter((s) => s.id !== id));
  };

  // Generate Reports
  const handleGenerateReport = async (type: 'daily' | 'stock' | 'payment', format: 'PDF' | 'Excel') => {
    let nextIdNumber = reports.length + 1;
    while (reports.some((r) => r.id === 'REP-' + nextIdNumber.toString().padStart(3, '0'))) {
      nextIdNumber++;
    }
    const id = 'REP-' + nextIdNumber.toString().padStart(3, '0');

    const newReport: ExportedReport = {
      id,
      name: `${type.toUpperCase()}_SUMMARY_GEN.${format === 'PDF' ? 'pdf' : 'xlsx'}`,
      type,
      format,
      timestamp: 'Just now',
      size: format === 'PDF' ? '1.8 MB' : '320 KB'
    };

    await apiFetch('/api/reports', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newReport) });
    setReports((old) => [newReport, ...old]);
  };

  // Cylinder stock CRUD actions
  const handleAddCylinder = async (newCyl: CylinderAsset) => {
    await apiFetch('/api/cylinders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newCyl) });
    setCylinders((old) => [...old, newCyl]);
  };

  const handleUpdateCylinder = async (updatedCyl: CylinderAsset) => {
    await apiFetch('/api/cylinders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedCyl) });
    setCylinders((old) => old.map((c) => (c.id === updatedCyl.id ? updatedCyl : c)));
  };

  const handleDeleteCylinder = async (id: string) => {
    await apiFetch(`/api/cylinders/${id}`, { method: 'DELETE' });
    setCylinders((old) => old.filter((c) => c.id !== id));
  };

  // Dues CRUD actions
  const handleAddDue = async (newDue: PendingDue) => {
    await apiFetch('/api/dues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newDue) });
    setDues((old) => [newDue, ...old]);
  };

  const handleUpdateDue = async (updatedDue: PendingDue) => {
    await apiFetch('/api/dues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedDue) });
    setDues((old) => old.map((d) => (d.id === updatedDue.id ? updatedDue : d)));
  };

  const handleDeleteDue = async (id: string) => {
    await apiFetch(`/api/dues/${id}`, { method: 'DELETE' });
    setDues((old) => old.filter((d) => d.id !== id));
  };

  const handleDeleteTransaction = async (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (tx) {
      if (tx.itemCategory === 'accessory') {
        const acc = accessories.find(a => a.id === tx.type);
        if (acc) {
           const updatedAcc = {
              ...acc,
              qtyOnline: tx.paymentMethod === 'UPI' ? acc.qtyOnline + tx.quantity : acc.qtyOnline,
              qtyOffline: tx.paymentMethod !== 'UPI' ? acc.qtyOffline + tx.quantity : acc.qtyOffline,
           };
           await apiFetch('/api/accessories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedAcc) });
           setAccessories(old => old.map(a => a.id === acc.id ? updatedAcc : a));
        }
      } else {
        const cyl = cylinders.find(c => c.id === tx.type);
        if (cyl) {
            const newFilled = cyl.filled + tx.quantity;
            const newEmpty = Math.max(0, cyl.empty - tx.quantity);
            const updatedCyl = {
              ...cyl,
              filled: newFilled,
              empty: newEmpty,
              capacity: Math.round((newFilled / ((newFilled + newEmpty) || 1)) * 100),
              status: newFilled < 50 ? 'LOW STOCK' : 'ACTIVE'
            };
            await apiFetch('/api/cylinders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedCyl) });
            setCylinders(old => old.map(c => c.id === cyl.id ? updatedCyl : c));
        }
      }
      if (tx.paymentMethod === 'Pending') {
        const expectedDueId = 'GAS-' + tx.customerId;
        const targetDue = dues.find(d => d.id === expectedDueId);
        if (targetDue) {
            await apiFetch(`/api/dues/${targetDue.id}`, { method: 'DELETE' });
            setDues((old) => old.filter((d) => d.id !== targetDue.id));
        }
      }
    }
    await apiFetch(`/api/transactions/${id}`, { method: 'DELETE' });
    setTransactions((old) => old.filter((t) => t.id !== id));
  };

  const handleAddRestockLog = async (newLog: any) => {
    await apiFetch('/api/restock', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newLog) });
    setRestockLogs((old) => [newLog, ...old]);
  };

  const handleDeleteRestockLog = async (logId: string, deductQuantity: number, typeId: string) => {
    await apiFetch(`/api/restock/${logId}`, { method: 'DELETE' });
    setRestockLogs((old) => old.filter((l) => l.id !== logId));
    if (deductQuantity > 0) {
      const cyl = cylinders.find(c => c.id === typeId || c.name.toLowerCase() === typeId.toLowerCase());
      if (cyl) {
          const newFilled = Math.max(0, cyl.filled - deductQuantity);
          const updatedCyl = {
              ...cyl,
              filled: newFilled,
              capacity: Math.round((newFilled / ((newFilled + cyl.empty) || 1)) * 100),
              status: newFilled < 50 ? 'LOW STOCK' : 'ACTIVE'
          };
          await apiFetch('/api/cylinders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedCyl) });
          setCylinders(old => old.map(c => c.id === cyl.id ? updatedCyl : c));
      }
    }
  };

  const handleDeleteReport = async (id: string) => {
    await apiFetch(`/api/reports/${id}`, { method: 'DELETE' });
    setReports((old) => old.filter((r) => r.id !== id));
  };

  // Reset and clear all live database states
  const handleClearAllData = async () => {
    await apiFetch('/api/clear-all', { method: 'POST' });
    setCylinders([]);
    setTransactions([]);
    setDues([]);
    setStaff([]);
    setReports([]);
    setRestockLogs([]);
  };

  // Render view panels dynamically
  const renderTabContent = () => {
    switch (activeTab) {
      case 'home':
        return (
          <DashboardView
            cylinders={cylinders}
            totalDues={totalOutstanding}
            totalSales={totalTodaySales}
            transactions={transactions}
            onRestock={handleRestock}
            onAddTransaction={handleAddTransaction}
            onNavigateToTab={setActiveTab}
            restockLogs={restockLogs}
            onAddRestockLog={handleAddRestockLog}
          />
        );
      case 'inventory':
        return (
          <InventoryView
            cylinders={cylinders}
            transactions={transactions}
            onRestock={handleRestock}
            onAddCylinder={handleAddCylinder}
            onUpdateCylinder={handleUpdateCylinder}
            onDeleteCylinder={handleDeleteCylinder}
            restockLogs={restockLogs}
            onAddRestockLog={handleAddRestockLog}
            onDeleteRestockLog={handleDeleteRestockLog}
          />
        );
      case 'sales':
        return (
          <SalesView
            cylinders={cylinders}
            transactions={transactions}
            onAddTransaction={handleAddTransaction}
            totalSales={totalTodaySales}
            onDeleteTransaction={handleDeleteTransaction}
            onImportTransactions={setTransactions}
            accessories={accessories}
          />
        );
      case 'dues':
        return (
          <DuesView
            dues={dues}
            onRecordPayment={handleRecordPayment}
            totalOutstanding={totalOutstanding}
            onAddDue={handleAddDue}
            onUpdateDue={handleUpdateDue}
            onDeleteDue={handleDeleteDue}
          />
        );
      case 'staff':
      case 'profile':
        return (
          <ProfileView
            profile={profile}
            onUpdateProfile={setProfile}
            onLogout={handleLogout}
            onNavigateToTab={setActiveTab}
            onClearAllData={handleClearAllData}
            staff={staff}
            onAddStaffMember={handleAddStaffMember}
            onToggleStaffStatus={handleToggleStaffStatus}
            onDeleteStaffMember={handleDeleteStaffMember}
            initialSubTab={activeTab === 'staff' ? 'staff' : 'info'}
          />
        );
      case 'reports':
        return (
          <ReportsView
            reports={reports}
            cylinders={cylinders}
            transactions={transactions}
            dues={dues}
            onGenerateReport={handleGenerateReport}
            onDeleteReport={handleDeleteReport}
          />
        );
      case 'accessories':
        return <AccessoriesView accessories={accessories} onUpdateAccessories={setAccessories} />;
      case 'expenses':
        return <ExpensesView />;
      default:
        return (
          <DashboardView
            cylinders={cylinders}
            totalDues={totalOutstanding}
            totalSales={totalTodaySales}
            transactions={transactions}
            onRestock={handleRestock}
            onAddTransaction={handleAddTransaction}
            onNavigateToTab={setActiveTab}
            restockLogs={restockLogs}
            onAddRestockLog={handleAddRestockLog}
          />
        );
    }
  };

  if (!role) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col">
      {/* TopAppBar Navigation Shell */}
      <header className="flex justify-between items-center px-6 py-2 w-full fixed top-0 z-50 bg-white shadow-sm border-b border-[#ebeef3]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-brand rounded-xl flex items-center justify-center text-white shadow-sm cursor-pointer" onClick={() => setActiveTab('home')}>
            <BarChart3 className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-primary-brand tracking-tight leading-none cursor-pointer" onClick={() => setActiveTab('home')}>
              Samiksha Assets
            </h1>
            <span className="text-[10px] text-[#717786] font-bold uppercase tracking-wider">Enterprise Logistics</span>
          </div>
        </div>

        {/* Global Notifications button */}
        <div className="flex items-center gap-3 relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-low border border-[#ebeef3] transition-all relative cursor-pointer"
          >
            <Bell className="w-5 h-5 text-[#717786]" />
            <span className="absolute top-1 right-1 bg-error-brand w-3 h-3 rounded-full border-2 border-white animate-pulse"></span>
          </button>

          {/* Active notifications drawer dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-12 bg-white rounded-2xl w-80 shadow-2xl border border-[#c1c6d7]/30 z-50 overflow-hidden animate-fade-in text-xs">
              <div className="bg-primary-brand text-white p-4 font-bold flex justify-between items-center">
                <span>Logistic Alarm Monitors</span>
                <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded-full uppercase">Alerts Active</span>
              </div>
              <div className="divide-y divide-[#ebeef3] max-h-80 overflow-y-auto">
                {cylinders.some(c => c.status === 'LOW STOCK') && (
                  <div className="p-4 bg-orange-50/50 flex gap-2.5 items-start">
                    <span className="w-2.5 h-2.5 bg-orange-500 rounded-full shrink-0 mt-1"></span>
                    <div>
                      <p className="font-bold text-[#181c20]">Cylinder Low Warning</p>
                      <p className="text-[#414754]">{cylinders.find(c => c.id === '6')?.name || 'Commercial 19kg'} is currently below threshold levels.</p>
                      <button
                        onClick={() => { setActiveTab('inventory'); setShowNotifications(false); }}
                        className="text-primary-brand font-bold underline mt-1 block"
                      >
                        Adjust reserves
                      </button>
                    </div>
                  </div>
                )}
                <div className="p-4 flex gap-2.5 items-start hover:bg-surface-low">
                  <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full shrink-0 mt-1"></span>
                  <div>
                    <p className="font-bold text-[#181c20]">All truck dispatches active</p>
                    <p className="text-[#414754]">4 logistic loops currently en route to partner Gagan terminals.</p>
                  </div>
                </div>
              </div>
              <div className="bg-surface-low p-3.5 text-center border-t border-[#ebeef3]">
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-[#717786] font-bold text-[11px] uppercase tracking-wider"
                >
                  Dismiss Drawer
                </button>
              </div>
            </div>
          )}

          {/* User Profile display info */}
          <div
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-2 cursor-pointer hover:bg-surface-low p-1 rounded-xl transition-all border border-[#ebeef3]"
          >
            <div className="w-8 h-8 rounded-full bg-primary-brand text-[#fefcff] font-extrabold flex items-center justify-center text-xs overflow-hidden">
              {role === 'owner' ? (
                profile ? profile.name.substring(0, 2).toUpperCase() : 'NU'
              ) : 'ST'}
            </div>
            <div className="hidden md:block text-left select-none pr-1.5">
              <p className="font-bold text-xs text-text-main leading-tight">
                {role === 'owner' ? (profile ? profile.name : 'No Active Profile') : 'Agency Staff'}
              </p>
              <p className="text-[10px] text-[#717786] font-bold uppercase leading-none">
                {role === 'owner' ? 'OWNER' : 'OPERATOR'}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Grid Wrapper with Desktop Sidebar vs Fluid mobile layout */}
      <div className="flex flex-1 pt-14">
        {/* Persistent left rail on desktops */}
        <aside className="hidden lg:flex flex-col justify-between w-56 bg-white border-r border-[#ebeef3] p-4 space-y-5 fixed left-0 top-14 bottom-0 z-40">
          <div className="space-y-4">
            {/* Nav Menu */}
            <nav className="space-y-1">
              {[
                { id: 'home', label: 'Dashboard', icon: Home },
                { id: 'inventory', label: 'Inventory', icon: Database },
                { id: 'sales', label: 'Record Sales', icon: Receipt },
                { id: 'dues', label: 'Pending Dues', icon: DollarSign },
                { id: 'accessories', label: 'Accessories', icon: ShoppingBag },
                { id: 'expenses', label: 'Daily Expenses', icon: Wallet },
                { id: 'reports', label: 'Reports', icon: FileText },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id as any)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all duration-150 cursor-pointer ${
                      activeTab === item.id
                        ? 'bg-[#f1f5f9] text-[#1e293b]'
                        : 'text-text-variant hover:bg-surface-low'
                    }`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-[#ebeef3] pt-4 space-y-1">
            <button
              onClick={() => setActiveTab('profile')}
              className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'profile' ? 'bg-[#f1f5f9] text-[#1e293b]' : 'text-text-variant hover:bg-surface-low'
              }`}
            >
              <User className="w-4.5 h-4.5" />
              <span>Owner Profile</span>
            </button>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-xs font-bold text-error-brand hover:bg-[#ba1a1a]/5 transition-all cursor-pointer"
            >
              <LogOut className="w-4.5 h-4.5" />
              <span>Logout accounts</span>
            </button>
          </div>
        </aside>

        {/* Dynamic Canvas Container */}
        <main className="flex-1 lg:pl-64 min-w-0 bg-surface-bg p-4 md:p-6 lg:p-8 pb-28 md:pb-12 h-full overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {renderTabContent()}
          </div>
        </main>
      </div>

      {/* Bottom Navigation drawer for small devices */}
      <nav className="fixed bottom-0 left-0 w-full z-40 lg:hidden flex justify-around items-center px-2 py-3 pb-safe bg-white shadow-[0_-4px_12px_rgba(0,0,0,0.05)] rounded-t-2xl border-t border-[#ebeef3]">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-center transition-transform cursor-pointer font-bold ${
            activeTab === 'home'
              ? 'text-primary-brand bg-[#f1f5f9] rounded-2xl px-4 py-1.5 shadow-xs'
              : 'text-text-variant'
          }`}
        >
          <Home className="w-5.5 h-5.5" />
          <span className="text-[10px] tracking-wider uppercase mt-1">Home</span>
        </button>

        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-center transition-transform cursor-pointer font-bold ${
            activeTab === 'inventory'
              ? 'text-primary-brand bg-[#f1f5f9] rounded-2xl px-4 py-1.5 shadow-xs'
              : 'text-text-variant'
          }`}
        >
          <Database className="w-5.5 h-5.5" />
          <span className="text-[10px] tracking-wider uppercase mt-1">Stock</span>
        </button>

        <button
          onClick={() => setActiveTab('sales')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-center transition-transform cursor-pointer font-bold ${
            activeTab === 'sales'
              ? 'text-primary-brand bg-[#f1f5f9] rounded-2xl px-4 py-1.5 shadow-xs'
              : 'text-text-variant'
          }`}
        >
          <Receipt className="w-5.5 h-5.5" />
          <span className="text-[10px] tracking-wider uppercase mt-1">Record</span>
        </button>

        <button
          onClick={() => setActiveTab('accessories')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-center transition-transform cursor-pointer font-bold ${
            activeTab === 'accessories'
              ? 'text-primary-brand bg-[#f1f5f9] rounded-2xl px-4 py-1.5 shadow-xs'
              : 'text-text-variant'
          }`}
        >
          <ShoppingBag className="w-5.5 h-5.5" />
          <span className="text-[10px] tracking-wider uppercase mt-1">Accessory</span>
        </button>

        <button
          onClick={() => setActiveTab('expenses')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-center transition-transform cursor-pointer font-bold ${
            activeTab === 'expenses'
              ? 'text-primary-brand bg-[#f1f5f9] rounded-2xl px-4 py-1.5 shadow-xs'
              : 'text-text-variant'
          }`}
        >
          <Wallet className="w-5.5 h-5.5" />
          <span className="text-[10px] tracking-wider uppercase mt-1">Expenses</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center justify-center px-3 py-1 text-center transition-transform cursor-pointer font-bold ${
            activeTab === 'profile'
              ? 'text-primary-brand bg-[#f1f5f9] rounded-2xl px-4 py-1.5 shadow-xs'
              : 'text-text-variant'
          }`}
        >
          <User className="w-5.5 h-5.5" />
          <span className="text-[10px] tracking-wider uppercase mt-1">Profile</span>
        </button>
      </nav>
    </div>
  );
}
