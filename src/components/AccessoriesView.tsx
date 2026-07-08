import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  PlusCircle,
  Trash2,
  Sparkles,
  RefreshCw,
  Coins,
  CreditCard,
  TrendingUp,
  Package,
  Search,
  CheckCircle2
} from 'lucide-react';
import { AccessoryItem } from '../types';

interface AccessoriesViewProps {
  accessories: AccessoryItem[];
  onUpdateAccessories: React.Dispatch<React.SetStateAction<AccessoryItem[]>> | ((items: AccessoryItem[]) => void);
}

export default function AccessoriesView({ accessories, onUpdateAccessories }: AccessoriesViewProps) {
  const setAccessories = onUpdateAccessories;

  // UI state filters
  const [searchTerm, setSearchTerm] = useState('');
  
  // Custom Accessory Creation Modal state
  const [showAddAccModal, setShowAddAccModal] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccRate, setNewAccRate] = useState<number>(180);
  const [newAccQty, setNewAccQty] = useState<number>(10);
  const [newAccCustomerNames, setNewAccCustomerNames] = useState<string[]>([]);
  const [newAccSection, setNewAccSection] = useState<'A-B'>('A-B');
  const [notifSuccess, setNotifSuccess] = useState(false);

  // Custom confirmation delete modal state
  const [itemToDelete, setItemToDelete] = useState<AccessoryItem | null>(null);
  const [viewingCustomerNamesFor, setViewingCustomerNamesFor] = useState<AccessoryItem | null>(null);

  // Filtered array
  const filteredAccessories = accessories.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isSectionCItem = (item: AccessoryItem) => {
    if (item.section) return item.section === 'C';
    const cNames = [
      'New Gas Connection',
      'Name Change',
      'Address Change',
      'Regulator Replacement',
      'Hose Pipe Replacement',
      'Other Charges'
    ];
    return cNames.includes(item.name);
  };

  const filteredGeneral = filteredAccessories.filter(item => !isSectionCItem(item));
  const filteredSectionC = filteredAccessories.filter(item => isSectionCItem(item));

  // Dynamic Calculated aggregates
  const totalItemsVolume = accessories.reduce((sum, item) => sum + item.qtyOffline + item.qtyOnline, 0);
  const grandTotalRevenue = accessories.reduce((sum, item) => sum + ((item.qtyOffline + item.qtyOnline) * item.rate), 0);

  const handleCreateAccessory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim()) return;

    const newItem: AccessoryItem = {
      id: 'acc-' + Date.now(),
      name: newAccName.trim(),
      qtyOffline: Math.max(0, newAccQty),
      qtyOnline: 0,
      rate: Math.max(0, newAccRate),
      section: newAccSection,
      customerNames: newAccCustomerNames.filter(n => n.trim())
    };

    setAccessories(prev => [...prev, newItem]);
    
    // Reset modal variables
    setNewAccName('');
    setNewAccRate(180);
    setNewAccQty(10);
    setNewAccCustomerNames([]);
    setNewAccSection('A-B');
    setShowAddAccModal(false);

    // Flash notification bubble
    setNotifSuccess(true);
    setTimeout(() => setNotifSuccess(false), 3000);
  };

  const handleResetDefaults = () => {
    if (confirm("Are you sure you want to restore the official default accessory lines and values? All current stock edits will be overridden.")) {
      const defaults: AccessoryItem[] = [
        { id: 'acc-1', name: 'Suraksha NALLI', qtyOffline: 13, qtyOnline: 0, rate: 180, section: 'A-B' },
        { id: 'acc-2', name: 'Hot Plate Elegant', qtyOffline: 5, qtyOnline: 0, rate: 1650, section: 'A-B' },
        { id: 'acc-3', name: 'Hot Plate High Star', qtyOffline: 3, qtyOnline: 0, rate: 1850, section: 'A-B' },
        { id: 'acc-4', name: 'Hot Plate Crystal', qtyOffline: 7, qtyOnline: 0, rate: 2100, section: 'A-B' },
        { id: 'acc-5', name: 'Hot Plate Crystal New', qtyOffline: 3, qtyOnline: 0, rate: 2250, section: 'A-B' },
        { id: 'acc-6', name: 'Lighter', qtyOffline: 37, qtyOnline: 0, rate: 120, section: 'A-B' },
        { id: 'acc-7', name: 'Regulator', qtyOffline: 20, qtyOnline: 0, rate: 250, section: 'A-B' },
        { id: 'acc-8', name: 'Other', qtyOffline: 10, qtyOnline: 0, rate: 350, section: 'A-B' },
        { id: 'acc-9', name: 'New Gas Connection', qtyOffline: 10, qtyOnline: 15, rate: 1500, section: 'C' },
        { id: 'acc-10', name: 'Name Change', qtyOffline: 5, qtyOnline: 10, rate: 350, section: 'C' },
        { id: 'acc-11', name: 'Address Change', qtyOffline: 8, qtyOnline: 12, rate: 150, section: 'C' },
        { id: 'acc-12', name: 'Regulator Replacement', qtyOffline: 12, qtyOnline: 18, rate: 290, section: 'C' },
        { id: 'acc-13', name: 'Hose Pipe Replacement', qtyOffline: 15, qtyOnline: 25, rate: 190, section: 'C' },
        { id: 'acc-14', name: 'Other Charges', qtyOffline: 20, qtyOnline: 30, rate: 100, section: 'C' }
      ];
      setAccessories(defaults);
    }
  };

  const handleDeleteItem = (id: string) => {
    setAccessories(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div className="space-y-6 pb-20 text-left animate-fade-in">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2.5 bg-teal-500/10 text-teal-700 rounded-2xl">
              <ShoppingBag className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-2xl font-black text-slate-800 tracking-tight">Appliances & Accessories</h2>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setShowAddAccModal(true)}
            className="flex-1 md:flex-initial h-10 px-4 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all shadow-md hover:shadow-lg active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Custom Model</span>
          </button>
          
          <button
            type="button"
            onClick={handleResetDefaults}
            className="h-10 px-3 border border-slate-300 hover:bg-slate-50 text-slate-700 font-extrabold rounded-xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            title="Restore default catalog items"
          >
            <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* SUCCESS BANNER TIMER */}
      {notifSuccess && (
        <div className="bg-teal-50 border border-teal-200 p-3 rounded-2xl flex items-center gap-2.5 text-teal-800 text-xs font-bold animate-fade-in">
          <CheckCircle2 className="w-4.5 h-4.5 text-teal-600" />
          <span>New accessory catalog line item added successfully. Persisted in Local Storage.</span>
        </div>
      )}

      {/* AGGREGATED STAT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Available Stock Volume */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Available Stock</span>
            <span className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">{totalItemsVolume} <span className="text-xs font-semibold text-slate-400">units</span></h4>
            <div className="flex items-center justify-between mt-1 text-xs font-bold text-teal-600">
              <span>Overall in-stock volume</span>
              <span>Active tracking</span>
            </div>
          </div>
        </div>

        {/* Global Stock Value */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Valuation</span>
            <span className="p-1.5 bg-amber-50 text-amber-700 rounded-lg">
              <Coins className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black text-slate-800 tracking-tight">₹{grandTotalRevenue.toLocaleString()}</h4>
          </div>
        </div>

        {/* Active Categories Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-slate-400" /> Product Categories
            </span>
            <span className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-3">
            <h4 className="text-2xl font-black tracking-tight text-slate-800">{accessories.length} <span className="text-xs font-bold text-slate-400">SKUs</span></h4>
          </div>
        </div>

      </div>

      {/* SEARCH AND CONTROL LINE */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search appliances, parts, or accessories by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-xs font-semibold"
          />
        </div>
        
        <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 self-end">
          <span>Active Registry Code:</span>
          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-mono text-[10px]">samiksha_accessories</span>
        </div>
      </div>

      {/* TWO SEPARATE TABLES: GENERAL APPLIANCES AND SECTION C CHARGES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* TABLE 1: GENERAL APPLIANCES & PARTS */}
        <div className="space-y-3">
          <div className="bg-slate-100 px-5 py-3 rounded-xl border border-slate-200 flex justify-between items-center">
            <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">SECTION A & B : Appliances & Parts Inventory</h3>
            <span className="text-[10px] font-bold bg-slate-200 text-slate-800 px-2.5 py-0.5 rounded-full">{filteredGeneral.length} items registered</span>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f1f5f9] text-[#475569] border-b border-[#e2e8f0]">
                    <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs text-[#475569]">Item Name</th>
                    <th className="px-5 py-4 font-bold uppercase tracking-wider text-center border border-slate-200/50 w-44 text-xs text-[#475569]">Available Stock</th>
                    <th className="px-5 py-4 font-bold uppercase tracking-wider text-right border border-slate-200/50 w-40 text-xs text-[#475569]">Rate (₹)</th>
                    <th className="px-5 py-4 font-bold uppercase tracking-wider text-right border border-slate-200/50 bg-[#f8fafc] w-48 text-xs text-[#475569]">Total Amount (₹)</th>
                    <th className="px-3 py-4 text-center border border-slate-200/50 w-16 text-xs text-[#475569]">Action</th>
                  </tr>
                </thead>
                
                <tbody className="divide-y divide-slate-150 bg-white">
                  {filteredGeneral.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-extrabold text-sm bg-slate-50/50">
                        No general appliances or parts matched your search term.
                      </td>
                    </tr>
                  ) : (
                    filteredGeneral.map((item) => {
                      const availableQty = item.qtyOffline + item.qtyOnline;
                      const totalAmt = (item.amount !== undefined && item.amount !== 0) ? item.amount : '';

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-all">
                          <td className="px-5 py-3.5 font-black text-slate-800 text-[13px] border border-slate-100">
                            {item.name}
                          </td>
                          <td className="px-5 py-3.5 border border-slate-100 text-center font-bold text-sm text-slate-700">
                            {availableQty}
                          </td>
                          <td className="px-5 py-3.5 border border-slate-100">
                            <div className="relative rounded-xl bg-white border border-slate-200 flex items-center px-2 shadow-xs focus-within:ring-2 focus-within:ring-teal-500/20">
                              <span className="text-[11px] font-bold text-slate-400 mr-1">₹</span>
                              <input
                                type="number"
                                value={item.rate}
                                onChange={(e) => {
                                  const val = Math.max(0, parseInt(e.target.value) || 0);
                                  setAccessories(prev => prev.map(acc => acc.id === item.id ? { ...acc, rate: val } : acc));
                                }}
                                className="w-full h-8 font-black text-slate-800 outline-none text-right bg-transparent p-0 text-xs focus:ring-0 border-none"
                                min="0"
                              />
                            </div>
                          </td>
                          <td className="px-5 py-3.5 border border-slate-100">
                            <div className="relative rounded-xl bg-white border border-slate-200 flex items-center px-2 shadow-xs focus-within:ring-2 focus-within:ring-teal-500/20">
                              <span className="text-[11px] font-bold text-slate-400 mr-1">₹</span>
                              <input
                                type="number"
                                value={totalAmt}
                                onChange={(e) => {
                                  const val = e.target.value === '' ? undefined : Math.max(0, parseInt(e.target.value) || 0);
                                  setAccessories(prev => prev.map(acc => acc.id === item.id ? { ...acc, amount: val } : acc));
                                }}
                                className="w-full h-8 font-black text-slate-800 outline-none text-right bg-transparent p-0 text-xs focus:ring-0 border-none"
                                min="0"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-3.5 border border-slate-100 text-center">
                            <button
                              type="button"
                              onClick={() => setItemToDelete(item)}
                              className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                              title="Delete Catalog item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}

                  {filteredGeneral.length > 0 && (
                    <tr className="bg-slate-100/95 font-extrabold text-slate-900 border-t-2 border-slate-300">
                      <td className="px-5 py-4 border border-slate-200 text-slate-900 uppercase tracking-wider text-[11px] font-black">
                        General Subtotal
                      </td>
                      <td className="px-5 py-4 border border-slate-200 text-center text-sm font-black bg-slate-50 text-slate-800">
                        {filteredGeneral.reduce((acc, curr) => acc + curr.qtyOffline + curr.qtyOnline, 0)}
                      </td>
                      <td className="px-5 py-4 border border-slate-200 text-right bg-slate-50 text-[10px] text-slate-400 font-bold uppercase">
                        Avg Rate: ₹{filteredGeneral.length > 0 ? Math.round(filteredGeneral.reduce((acc, curr) => acc + curr.rate, 0) / filteredGeneral.length) : 0}
                      </td>
                      <td className="px-5 py-4 border border-slate-200 bg-teal-50 text-teal-800 text-right text-sm font-black">
                        ₹{(filteredGeneral.reduce((acc, curr) => acc + (curr.qtyOffline + curr.qtyOnline) * curr.rate, 0)).toLocaleString()}
                      </td>
                      <td className="px-3 py-4 border border-slate-200 bg-slate-50"></td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* TABLE 2: SECTION C : NEW CONNECTION / NAME CHANGE / AGENCY CHARGES */}
        <div className="space-y-3">
          <div className="bg-slate-100 px-5 py-3 rounded-xl border border-slate-200 flex justify-between items-center">
            <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">SECTION C : NEW CONNECTION / NAME CHANGE / AGENCY CHARGES</h3>
            <span className="text-[10px] font-bold bg-slate-200 text-slate-800 px-2.5 py-0.5 rounded-full">{filteredSectionC.length} charges configured</span>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#f1f5f9] text-[#475569] border-b border-[#e2e8f0]">
                    <th className="px-5 py-4 font-bold uppercase tracking-wider border border-slate-200/50 text-xs text-[#475569]">Item Name</th>
                    <th className="px-5 py-4 font-bold uppercase tracking-wider text-center border border-slate-200/50 text-xs text-[#475569]">Customer Name</th>
                    <th className="px-5 py-4 font-bold uppercase tracking-wider text-right border border-slate-200/50 bg-[#f8fafc] w-48 text-xs text-[#475569]">Amount (₹)</th>
                    <th className="px-3 py-4 text-center border border-slate-200/50 w-16 text-xs text-[#475569]">Action</th>
                  </tr>
                </thead>
                
                <tbody className="divide-y divide-slate-150 bg-white">
                  {filteredSectionC.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-12 text-center text-slate-400 font-extrabold text-sm bg-slate-50/50">
                        No Section C agency charges matched your search term.
                      </td>
                    </tr>
                  ) : (
                    filteredSectionC.map((item) => {
                      const availableQty = item.qtyOffline + item.qtyOnline;
                      const totalAmt = (item.amount !== undefined && item.amount !== 0) ? item.amount : '';

                      return (
                        <tr key={item.id} className="hover:bg-slate-50/70 transition-all">
                          <td className="px-5 py-3.5 font-black text-slate-800 text-[13px] border border-slate-100">
                            {item.name}
                          </td>
                          <td className="px-5 py-3.5 border border-slate-100 text-center font-bold text-sm text-slate-700">
                            <button
                              type="button"
                              onClick={() => setViewingCustomerNamesFor(item)}
                              className="w-full h-8 font-bold text-teal-700 hover:text-teal-800 outline-none bg-teal-50 rounded-lg p-0 text-xs text-center focus:ring-0 cursor-pointer"
                            >
                              {item.customerNames && item.customerNames.length > 0 ? item.customerNames.join(', ') : "View"}
                            </button>
                          </td>
                          <td className="px-5 py-3.5 border border-slate-100">
                            <div className="relative rounded-xl bg-white border border-slate-200 flex items-center px-2 shadow-xs focus-within:ring-2 focus-within:ring-teal-500/20">
                              <span className="text-[11px] font-bold text-slate-400 mr-1">₹</span>
                              <input
                                type="number"
                                value={totalAmt}
                                onChange={(e) => {
                                  const val = e.target.value === '' ? undefined : Math.max(0, parseInt(e.target.value) || 0);
                                  setAccessories(prev => prev.map(acc => acc.id === item.id ? { ...acc, amount: val } : acc));
                                }}
                                className="w-full h-8 font-black text-slate-800 outline-none text-right bg-transparent p-0 text-xs focus:ring-0 border-none"
                                min="0"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-3.5 border border-slate-100 text-center">
                            <button
                              type="button"
                              onClick={() => setItemToDelete(item)}
                              className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                              title="Delete Catalog item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}

                  {filteredSectionC.length > 0 && (
                    <tr className="bg-slate-100/95 font-extrabold text-slate-900 border-t-2 border-slate-300">
                      <td className="px-5 py-4 border border-slate-200 text-slate-900 uppercase tracking-wider text-[11px] font-black">
                        Section C Subtotal
                      </td>
                      <td className="px-5 py-4 border border-slate-200"></td>
                      <td className="px-5 py-4 border border-slate-200 bg-teal-50 text-teal-800 text-right text-sm font-black">
                        ₹{(filteredSectionC.reduce((acc, curr) => acc + (curr.amount ?? 0), 0)).toLocaleString()}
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

      {/* CREATE MODAL ENVELOPE */}
      {showAddAccModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-[#c1c6d7]/30 transform scale-100 transition-all">
            
            <div className="bg-gradient-to-r from-teal-50 to-slate-50 text-teal-950 p-5 flex justify-between items-center border-b border-teal-100">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-teal-700" /> Register Appliance / Part
              </h3>
              <button
                type="button"
                onClick={() => setShowAddAccModal(false)}
                className="text-teal-800/80 hover:text-teal-900 font-black text-sm select-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAccessory} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Item Description / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Gas Pipe, Gas Valve, Clamp..."
                  value={newAccName}
                  onChange={(e) => setNewAccName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm font-semibold bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Unit Pricing Rate (₹)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newAccRate}
                  onChange={(e) => setNewAccRate(parseInt(e.target.value) || 0)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm font-semibold bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Initial Stock (Qty)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newAccQty}
                  onChange={(e) => setNewAccQty(parseInt(e.target.value) || 0)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm font-semibold bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Customer Names (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe, Jane Smith"
                  value={newAccCustomerNames.join(', ')}
                  onChange={(e) => setNewAccCustomerNames(e.target.value.split(',').map(n => n.trim()))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-sm font-semibold bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Destination Table Section</label>
                <select
                  value={newAccSection}
                  onChange={(e) => setNewAccSection(e.target.value as 'A-B')}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600 outline-none text-xs font-semibold bg-white select-none cursor-pointer"
                >
                  <option value="A-B">SECTION A & B : Appliances & Parts</option>
                </select>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddAccModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all text-xs cursor-pointer text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl shadow-xs transition-all text-xs cursor-pointer text-center"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 border border-slate-100 transform scale-100 transition-all space-y-4">
            <div className="flex items-center gap-3 text-red-600">
              <div className="p-2.5 bg-red-50 rounded-2xl">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <h3 className="font-black text-base text-slate-800">Confirm Deletion</h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to remove <span className="font-bold text-slate-700">"{itemToDelete.name}"</span> permanently from your inventory and tracking catalog? This action cannot be undone.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setItemToDelete(null)}
                className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl transition-all text-xs cursor-pointer text-center"
              >
                No, Keep It
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeleteItem(itemToDelete.id);
                  setItemToDelete(null);
                }}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-xl shadow-xs transition-all text-xs cursor-pointer text-center"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW CUSTOMER NAMES MODAL */}
      {viewingCustomerNamesFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 border border-slate-100 transform scale-100 transition-all space-y-4">
            <h3 className="font-black text-base text-slate-800">Customers: {viewingCustomerNamesFor.name}</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {(viewingCustomerNamesFor.customerNames || []).map((name, idx) => (
                <div key={idx} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg text-xs font-bold text-slate-700">
                  {name}
                  <button 
                    onClick={() => {
                      setAccessories(prev => prev.map(acc => acc.id === viewingCustomerNamesFor.id ? { ...acc, customerNames: (acc.customerNames || []).filter((_, i) => i !== idx) } : acc));
                    }}
                    className="text-red-500 hover:text-red-700"
                  >✕</button>
                </div>
              ))}
              {(viewingCustomerNamesFor.customerNames || []).length === 0 && <p className="text-xs text-slate-400">No customers listed.</p>}
            </div>
            <button
              type="button"
              onClick={() => setViewingCustomerNamesFor(null)}
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl shadow-xs transition-all text-xs cursor-pointer text-center"
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
