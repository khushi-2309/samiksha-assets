import React, { useState } from 'react';
import { 
  Search, 
  Database, 
  AlertCircle, 
  Circle, 
  CheckCircle, 
  Plus, 
  RefreshCw, 
  Edit2, 
  Trash2, 
  Tag, 
  ArrowRight, 
  PlusCircle,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpCircle,
  Truck,
  ShoppingCart,
  Calendar,
  History,
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { CylinderAsset, CylinderType, Transaction } from '../types';

interface InventoryViewProps {
  cylinders: CylinderAsset[];
  transactions: Transaction[];
  onRestock: (cylinderId: string, amount: number) => void;
  onAddCylinder: (newCyl: CylinderAsset) => void;
  onUpdateCylinder: (updatedCyl: CylinderAsset) => void;
  onDeleteCylinder: (id: string) => void;
  restockLogs: any[];
  onAddRestockLog: (log: any) => void;
  onDeleteRestockLog: (logId: string, deductQuantity: number, typeId: string) => void;
}

export default function InventoryView({
  cylinders,
  transactions,
  onRestock,
  onAddCylinder,
  onUpdateCylinder,
  onDeleteCylinder,
  restockLogs,
  onAddRestockLog,
  onDeleteRestockLog
}: InventoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'low' | 'out'>('all');
  
  // Tab for the logs console (Inbound arrivals vs Outbound Sales dispatches)
  const [logsConsoleTab, setLogsConsoleTab] = useState<'inward' | 'outward'>('inward');

  // Modals visibility States
  const [showAddStockModal, setShowAddStockModal] = useState(false);
  const [showAddCylinderModal, setShowAddCylinderModal] = useState(false);
  const [editingCylinder, setEditingCylinder] = useState<CylinderAsset | null>(null);
  const [cylinderToDelete, setCylinderToDelete] = useState<{ id: string; name: string } | null>(null);
  const [showPhysicalModels, setShowPhysicalModels] = useState(false);

  // States for Quick Restock Action
  const [selectedCyl, setSelectedCyl] = useState<string>(cylinders[0]?.id || '');
  const [addQty, setAddQty] = useState<number>(30);

  // Form states for creating a new Cylinder type
  const [newCylId, setNewCylId] = useState('');
  const [newCylName, setNewCylName] = useState('');
  const [newCylDesc, setNewCylDesc] = useState('');
  const [newCylCategory, setNewCylCategory] = useState<'Domestic' | 'Commercial' | 'Industrial' | 'Specialized'>('Domestic');
  const [newCylPrice, setNewCylPrice] = useState<number>(1150);
  const [newCylFilled, setNewCylFilled] = useState<number>(80);
  const [newCylEmpty, setNewCylEmpty] = useState<number>(20);

  // Form states for editing a Cylinder type
  const [editCylName, setEditCylName] = useState('');
  const [editCylDesc, setEditCylDesc] = useState('');
  const [editCylCategory, setEditCylCategory] = useState<'Domestic' | 'Commercial' | 'Industrial' | 'Specialized'>('Domestic');
  const [editCylPrice, setEditCylPrice] = useState<number>(1000);
  const [editCylFilled, setEditCylFilled] = useState<number>(40);
  const [editCylEmpty, setEditCylEmpty] = useState<number>(10);

  // Re-sync states when selections are available
  React.useEffect(() => {
    if (cylinders.length > 0 && !selectedCyl) {
      setSelectedCyl(cylinders[0].id);
    }
  }, [cylinders]);

  // Aggregate stats directly from variables to answer the user's specific questions
  // 1. Available Stack (FILLED / Ready stock)
  const totalAvailableFilled = cylinders.reduce((acc, c) => acc + c.filled, 0);

  // 2. Empty Shells Count (Stored empty cylinders)
  const totalEmptyShells = cylinders.reduce((acc, c) => acc + c.empty, 0);

  // 4. Total Stock (Available stock)
  const totalStock = totalAvailableFilled;

  // 5. Going to / Dispatched to Customers (Active transactions)
  const totalDispatchedToCustomers = transactions.reduce((acc, t) => acc + t.quantity, 0);

  const lowStockThresholdCount = cylinders.filter(c => c.filled < 20).length;

  // Search and Filter calculation
  const filteredCylinders = cylinders.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          c.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (activeFilter === 'low') return c.status === 'LOW STOCK' || c.filled < 20;
    if (activeFilter === 'out') return c.filled === 0;
    
    return true;
  });

  // Action: Add stock (Filled) to existing cylinder type
  const handleAddStock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCyl) {
      alert('Please select a cylinder model first.');
      return;
    }
    onRestock(selectedCyl, addQty);
    
    // Log new inward arrival
    const targetCyl = cylinders.find(c => c.id === selectedCyl);
    const newLog = {
      id: 'RST-' + (Math.floor(Math.random() * 9000) + 1000),
      type: selectedCyl,
      name: targetCyl ? targetCyl.name : selectedCyl,
      quantity: addQty,
      date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    onAddRestockLog(newLog);

    alert(`Successfully added ${addQty} units to ${selectedCyl}! Inbound stock database synced.`);
    setShowAddStockModal(false);
  };

  // Action: Increment Stock directly by quick buttons
  const handleQuickAdd = (id: string, qty: number) => {
    onRestock(id, qty);
    
    // Log new inward arrival
    const targetCyl = cylinders.find(c => c.id === id);
    const newLog = {
      id: 'RST-' + (Math.floor(Math.random() * 9000) + 1000),
      type: id,
      name: targetCyl ? targetCyl.name : id,
      quantity: qty,
      date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    onAddRestockLog(newLog);

    alert(`Quick added ${qty} units of filled stock to ${id}! Recorded in inward log.`);
  };

  // Action: Create brand new cylinder model (stock type)
  const handleCreateCylinder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCylId.trim() || !newCylName.trim()) {
      alert('Please state a valid Model Code & Name.');
      return;
    }

    const cleanedId = newCylId.trim().toLowerCase().replace(/\s+/g, '-');
    if (cylinders.some(c => c.id.toLowerCase() === cleanedId)) {
      alert(`Error: A cylinder with ID "${cleanedId}" already exists.`);
      return;
    }

    const newAsset: CylinderAsset = {
      id: cleanedId,
      name: newCylName.trim(),
      description: newCylDesc.trim() || 'LPG Cylinder Cylinder stock standard packaging',
      category: newCylCategory,
      price: Number(newCylPrice) || 0,
      filled: Number(newCylFilled) || 0,
      empty: Number(newCylEmpty) || 0,
      capacity: Math.round((Number(newCylFilled) / (((Number(newCylFilled) + Number(newCylEmpty)) || 1))) * 100),
      status: Number(newCylFilled) < 20 ? 'LOW STOCK' : 'ACTIVE'
    };

    onAddCylinder(newAsset);
    alert(`Successfully registered new asset model: ${newAsset.name}`);
    setShowAddCylinderModal(false);
    
    // reset form fields
    setNewCylId('');
    setNewCylName('');
    setNewCylDesc('');
    setNewCylPrice(1150);
    setNewCylFilled(80);
    setNewCylEmpty(20);
  };

  // Action: Initiate Cylinder Editing
  const handleStartEdit = (cyl: CylinderAsset) => {
    setEditingCylinder(cyl);
    setEditCylName(cyl.name);
    setEditCylDesc(cyl.description);
    setEditCylCategory(cyl.category);
    setEditCylPrice(cyl.price);
    setEditCylFilled(cyl.filled);
    setEditCylEmpty(cyl.empty);
  };

  // Action: Save edited cylinder details
  const handleSaveEditCylinder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCylinder) return;

    const updated: CylinderAsset = {
      ...editingCylinder,
      name: editCylName.trim(),
      description: editCylDesc.trim(),
      category: editCylCategory,
      price: Number(editCylPrice) || 0,
      filled: Number(editCylFilled) || 0,
      empty: Number(editCylEmpty) || 0,
      capacity: Math.round((Number(editCylFilled) / (((Number(editCylFilled) + Number(editCylEmpty)) || 1))) * 100),
      status: Number(editCylFilled) < 20 ? 'LOW STOCK' : 'ACTIVE'
    };

    onUpdateCylinder(updated);
    alert(`Cylinder "${updated.name}" updated successfully!`);
    setEditingCylinder(null);
  };

  // Action: Delete a specific Inward Arrival log and optionally adjust stock
  const handleDeleteArrival = (logId: string) => {
    const log = restockLogs.find(l => l.id === logId);
    if (!log) return;

    const confirmDeduct = window.confirm(
      `Do you want to delete Inbound Arrival log "${log.id}" for ${log.name}?\n\n` +
      `Click "OK" to delete the log AND subtract ${log.quantity} units from active available stock.\n` +
      `Click "Cancel" to ONLY delete the log entry without changing active stock levels.`
    );

    const deductQty = confirmDeduct ? log.quantity : 0;
    onDeleteRestockLog(log.id, deductQty, log.type || log.name);
  };

  return (
    <div className="space-y-4" id="inventory-view-root">
      
      {/* Title Header with Bilingual subtitles to map user query */}
      <header className="bg-white rounded-3xl p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left">
        <div>
          <h2 className="text-2xl font-black text-text-main tracking-tight">
            Inventory &amp; Stock Ledger
          </h2>
        </div>

        <div className="flex gap-2.5 self-stretch md:self-auto">
          <button
            onClick={() => setShowAddStockModal(true)}
            className="flex-1 md:flex-initial bg-primary-brand hover:bg-primary-container text-white text-xs font-black px-4.5 py-3 rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm uppercase tracking-wider"
          >
            <ArrowDownCircle className="w-4 h-4" />
            Stock Inward (Restock)
          </button>
          <button
            onClick={() => setShowAddCylinderModal(true)}
            className="flex-1 md:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-4.5 py-3 rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm uppercase tracking-wider"
          >
            <PlusCircle className="w-4 h-4" />
            New Model (Add)
          </button>
        </div>
      </header>

      {/* 5 Core Inventory KPIs matching user's exact requirements */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4.5" id="user-req-stock-kpis">
        
        {/* KPI 1: Available Filled Stock */}
        <div className="bg-white p-5 rounded-2xl shadow-xs text-left transition-all flex flex-col justify-between hover:shadow-md">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-emerald-55 font-bold text-emerald-800 bg-emerald-100 rounded-xl">
              <CheckCircle className="w-5.5 h-5.5" />
            </div>
            <span className="text-[9px] font-black tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full uppercase">
              READY FOR SALE
            </span>
          </div>
          <div>
            <span className="text-[#64748b] text-[10px] font-bold tracking-widest block uppercase">
              Available Stock
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-800 leading-none">
                {totalAvailableFilled.toLocaleString()}
              </span>
              <span className="text-xs font-extrabold text-[#717786]">Units</span>
            </div>
          </div>
        </div>

        {/* KPI 2: New Stock Arrived */}
        <div className="bg-white p-5 rounded-2xl shadow-xs text-left transition-all flex flex-col justify-between hover:shadow-md">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-slate-100 text-slate-800 rounded-xl">
              <ArrowDownCircle className="w-5.5 h-5.5" />
            </div>
            <span className="text-[9px] font-black tracking-wider text-[#1e293b] bg-[#f1f5f9] px-2.5 py-0.5 rounded-full uppercase">
              NEW STOCK RECEIVED
            </span>
          </div>
        </div>

        {/* KPI 3: Total Stock */}
        <div className="bg-white p-5 rounded-2xl shadow-xs text-left transition-all flex flex-col justify-between hover:shadow-md">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-violet-100 text-violet-700 rounded-xl">
              <TrendingUp className="w-5.5 h-5.5" />
            </div>
            <span className="text-[9px] font-black tracking-wider text-violet-700 bg-violet-50 px-2.5 py-0.5 rounded-full uppercase">
              TOTAL SYSTEM STOCK
            </span>
          </div>
          <div>
            <span className="text-[#64748b] text-[10px] font-bold tracking-widest block uppercase">
              Total Stock
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-800 leading-none">
                {totalStock.toLocaleString()}
              </span>
              <span className="text-xs font-extrabold text-[#717786]">Units</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Sent to Customers / Outbound */}
        <div className="bg-white p-5 rounded-2xl shadow-xs text-left transition-all flex flex-col justify-between hover:shadow-md">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-orange-100 text-orange-700 rounded-xl">
              <ShoppingCart className="w-5.5 h-5.5" />
            </div>
            <span className="text-[9px] font-black tracking-wider text-orange-700 bg-orange-50 px-2.5 py-0.5 rounded-full uppercase">
              OUTBOUND ACTIVE
            </span>
          </div>
          <div>
            <span className="text-[#64748b] text-[10px] font-bold tracking-widest block uppercase">
              Going to Customers
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-800 leading-none">
                {totalDispatchedToCustomers.toLocaleString()}
              </span>
              <span className="text-xs font-extrabold text-[#717786]">Units</span>
            </div>
          </div>
        </div>

        {/* KPI 5: Empty Shells */}
        <div className="bg-white p-5 rounded-2xl shadow-xs text-left transition-all flex flex-col justify-between hover:shadow-md">
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-slate-100 text-slate-700 rounded-xl">
              <Database className="w-5.5 h-5.5" />
            </div>
            <span className="text-[9px] font-black tracking-wider text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full uppercase block">
              REFILLABLE PILE
            </span>
          </div>
          <div>
            <span className="text-[#64748b] text-[10px] font-semibold tracking-widest block uppercase text-slate-500">
              Empty Shells
            </span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-2xl font-black text-slate-800 leading-none">
                {totalEmptyShells.toLocaleString()}
              </span>
              <span className="text-xs font-extrabold text-[#717786]">Units</span>
            </div>
          </div>
        </div>

      </section>

      {/* Cylinder-wise Split Ledger Table */}
      <section className="bg-white rounded-3xl p-6 shadow-xs text-left space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#f1f4f9] pb-4">
          <div>
            <h3 className="text-base font-black text-text-main flex items-center gap-2">
              <Database className="w-5 h-5 text-primary-brand" />
              Cylinder Reconciliation Ledger
            </h3>
          </div>
          <span className="text-xs font-bold text-text-variant shrink-0 bg-surface-low px-3 py-1.5 rounded-xl border border-[#ebeef3]">
            Active Categories: <strong>{cylinders.length} Types</strong>
          </span>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#ebeef3]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-low text-[#717786] text-[10px] font-black uppercase tracking-wider border-b border-[#ebeef3]">
                <th className="p-4">Cylinder Package / Name</th>
                <th className="p-4 text-center">Available Stock (Filled / Ready)</th>
                <th className="p-4 text-center text-slate-500">Empty Shells</th>
                <th className="p-4 text-center text-emerald-600">New Arrived</th>
                <th className="p-4 text-center text-orange-600">Dispatched (Going to Customer)</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1f4f9]">
              {cylinders.map((cyl) => {
                // Calculate local stats
                const cInward = restockLogs
                  .filter(r => r.type.toLowerCase() === cyl.id.toLowerCase())
                  .reduce((acc, r) => acc + r.quantity, 0);

                const cDispatched = transactions
                  .filter(t => t.type.toLowerCase() === cyl.id.toLowerCase())
                  .reduce((acc, t) => acc + t.quantity, 0);

                const totalCylCount = cyl.filled + cyl.empty;
                const isLow = cyl.filled < 20;

                return (
                  <tr key={cyl.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4">
                      <div className="font-extrabold text-[#181c20] text-xs leading-none">{cyl.name}</div>
                      <span className="text-[9px] font-mono font-bold text-text-variant/60 block mt-1 uppercase">
                        ID: {cyl.id}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="font-extrabold text-sm text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        {cyl.filled}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className="font-extrabold text-sm text-[#EA580C]">
                        {cyl.empty}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`font-black text-sm text-[#1e293b] ${cInward > 0 ? 'bg-[#f1f5f9] px-2 py-0.5 rounded' : ''}`}>
                        {cInward}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <span className={`font-black text-sm text-orange-600 ${cDispatched > 0 ? 'bg-orange-50 px-2 py-0.5 rounded' : ''}`}>
                        {cDispatched}
                      </span>
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <span className={`text-[9px] font-extrabold tracking-wider uppercase px-2 py-0.5 rounded ${
                        isLow ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {isLow ? 'LOW STOCK' : 'STABLE'}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {cylinders.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-xs text-text-variant font-medium">
                    No active cylinders defined in ledger. Click "Add New Model" to register tracking.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-2 p-3 bg-slate-50/80 rounded-2xl border border-slate-200/60 text-xs text-slate-800 leading-relaxed font-medium">
          <Info className="w-5 h-5 text-slate-600 shrink-0" />
          <span>
            <strong>Note:</strong> Filled values increase when <strong>Stock Arrives</strong> and empty shells decrease as they are converted back. Outward sales transactions subtract Available stock and automatically transfer shells to the Empty stack.
          </span>
        </div>
      </section>

      {/* Modern Catalog & Management Shell Control Controls */}
      <section className="space-y-4 text-left pt-3">
        {/* Toggle Button for Physical Cylinder Models */}
        <button
          type="button"
          onClick={() => setShowPhysicalModels(!showPhysicalModels)}
          className="w-full bg-white hover:bg-slate-50/50 rounded-3xl p-5 flex items-center justify-between text-left transition-all cursor-pointer shadow-xs focus:outline-none hover:shadow-md group"
        >
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-100 text-slate-800 rounded-2xl group-hover:bg-slate-200 transition-colors">
              <Database className="w-5.5 h-5.5" />
            </div>
            <div>
              <h3 className="font-black text-base text-text-main flex items-center gap-2">
                Physical Cylinder Models
                <span className="bg-slate-100 text-[#1e293b] text-[10px] font-bold px-2.5 py-0.5 rounded-full select-none">
                  {cylinders.length} Registered
                </span>
              </h3>
              <p className="text-xs text-[#717786] font-semibold mt-0.5">
                {showPhysicalModels ? "Click to hide the cylinder catalog models." : "Click to show all registered cylinder models and manage stocks."}
              </p>
            </div>
          </div>
          <div className="p-2 border border-[#ebeef3] rounded-xl text-[#717786] group-hover:text-text-main transition-all bg-slate-50 flex items-center justify-center">
            {showPhysicalModels ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {showPhysicalModels && (
          <div className="bg-slate-50/50 p-6 rounded-3xl space-y-5 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div>
                <h4 className="font-extrabold text-sm text-text-main">
                  Cylinder Configuration Catalog
                </h4>
                <p className="text-[11px] text-[#717786] font-semibold">
                  Filter, configure, edit, or remove cataloged package listings.
                </p>
              </div>

              {/* Catalog Filter chips */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'All Catalog Types' },
                  { id: 'low', label: 'Low Stock Only ⚠️' },
                  { id: 'out', label: 'Out of Stock' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setActiveFilter(chip.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeFilter === chip.id
                        ? 'bg-[#1e293b] text-white shadow-xs'
                        : 'bg-[#ebeef3] text-text-variant hover:bg-[#e0e3e8]'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Catalog search bar input widget */}
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#717786]">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search cylinders by name or code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-2.5 bg-white border border-[#c1c6d7] rounded-xl text-xs text-text-main font-semibold outline-none focus:ring-2 focus:ring-[#1e293b] transition-all"
              />
            </div>

            {/* Catalog grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCylinders.map((cyl) => {
                const isLow = cyl.filled < 20;
                const percentage = cyl.filled + cyl.empty > 0 ? Math.round((cyl.filled / (cyl.filled + cyl.empty)) * 100) : 0;
                return (
                  <div key={cyl.id} className="bg-white rounded-2xl p-5 transition-all relative group shadow-xs hover:shadow-md">
                    
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <div>
                        <span className="text-[9px] bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">
                          {cyl.id}
                        </span>
                        <h4 className="font-extrabold text-sm text-text-main mt-1 leading-tight">{cyl.name}</h4>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase ${
                        isLow ? 'bg-red-50 text-red-700 font-sans' : 'bg-emerald-50 text-emerald-700 font-sans'
                      }`}>
                        {isLow ? 'Low Stock' : 'Stable'}
                      </span>
                    </div>

                    <p className="text-xs text-[#717786] line-clamp-2 leading-relaxed mb-4 min-h-[32px]">
                      {cyl.description}
                    </p>

                    {/* Filled, empty split counts */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-[#f0f4ff] p-3 rounded-xl text-center border border-[#f1f5f9]">
                        <span className="text-[9px] font-bold text-[#1e293b] block uppercase tracking-wider mb-0.5">FILLED</span>
                        <p className="text-lg font-black text-slate-900 leading-none">{cyl.filled}</p>
                      </div>
                      <div className="bg-[#fafbfd] p-3 rounded-xl text-center border border-[#ebeef3]">
                        <span className="text-[9px] font-bold text-text-variant block uppercase tracking-wider mb-0.5">EMPTY SHELLS</span>
                        <p className="text-lg font-black text-[#EA580C] leading-none">{cyl.empty}</p>
                      </div>
                    </div>

                    {/* Progress stock bar */}
                    <div className="space-y-1.5 mb-4">
                      <div className="flex justify-between items-center text-[10px] text-[#717786]">
                        <span className="font-bold">Ratio Filled</span>
                        <span className="font-black">{percentage}% filled</span>
                      </div>
                      <div className="h-2 bg-[#f1f4f9] rounded-full overflow-hidden border border-[#ebeef3]">
                        <div 
                          className={`h-full rounded-full transition-all duration-300 ${isLow ? 'bg-error-brand' : 'bg-primary-brand'}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex justify-between items-center bg-[#fafbfd] -mx-5 -mb-5 p-3 rounded-b-2xl border-t border-[#ebeef3] px-5">
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(cyl.id, 20)}
                          className="px-2.5 py-1 rounded bg-[#1e293b]/5 hover:bg-[#1e293b] hover:text-white text-[#1e293b] text-[10px] font-black cursor-pointer transition-all border border-[#1e293b]/10"
                        >
                          +20
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAdd(cyl.id, 50)}
                          className="px-2.5 py-1 rounded bg-[#1e293b]/5 hover:bg-[#1e293b] hover:text-white text-[#1e293b] text-[10px] font-black cursor-pointer transition-all border border-[#1e293b]/10"
                        >
                          +50
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(cyl)}
                          className="p-1 px-2 text-[#717786] hover:text-primary-brand hover:bg-[#f1f4f9] rounded text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setCylinderToDelete({ id: cyl.id, name: cyl.name })}
                          className="p-1 px-2 text-red-600 hover:bg-red-50 rounded text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>

                  </div>
                );
              })}
              {filteredCylinders.length === 0 && (
                <div className="col-span-full py-16 text-center text-xs text-text-variant">
                  No categories match your current search queries. Enter custom ones or adjust the criteria filters.
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Dialog A: Register Stock Arrival (Restock) */}
      {showAddStockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30">
            <div className="flex justify-between items-center border-b border-[#ebeef3] pb-3 mb-4">
              <h3 className="font-extrabold text-base text-text-main flex items-center gap-1.5">
                <Database className="w-5 h-5 text-primary-brand" /> Inward Stock Arrival
              </h3>
              <button
                onClick={() => setShowAddStockModal(false)}
                className="text-text-variant hover:text-text-main font-bold select-none cursor-pointer p-1"
              >
                ✕
              </button>
            </div>
            {cylinders.length === 0 ? (
              <div className="text-center py-6 space-y-3">
                <p className="text-xs text-text-variant font-semibold">No active cylinder models defined. Please create a cylinder catalog type first!</p>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddStockModal(false);
                    setShowAddCylinderModal(true);
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold uppercase"
                >
                  Create Model
                </button>
              </div>
            ) : (
              <form onSubmit={handleAddStock} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Cylinder Model Type</label>
                  <select
                    value={selectedCyl}
                    onChange={(e) => setSelectedCyl(e.target.value)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low outline-none focus:ring-2 focus:ring-primary-brand text-left"
                  >
                    {cylinders.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Inward Delivery Quantity (Ready / Filled Stock)</label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    required
                    value={addQty}
                    onChange={(e) => setAddQty(parseInt(e.target.value) || 0)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddStockModal(false)}
                    className="flex-1 py-3 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-1 px-3 bg-primary-brand hover:bg-primary-container text-white font-bold rounded-xl text-xs uppercase tracking-wider cursor-pointer font-sans"
                  >
                    Confirm Restock Entry
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Dialog B: Add New Cylinder Model Asset */}
      {showAddCylinderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl p-6 border border-[#c1c6d7]/30 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#ebeef3] pb-3 mb-4">
              <h3 className="font-extrabold text-base text-text-main flex items-center gap-1.5">
                <PlusCircle className="w-5 h-5 text-emerald-600" /> Register Cylinder Model Type
              </h3>
              <button
                onClick={() => setShowAddCylinderModal(false)}
                className="text-text-variant hover:text-text-main font-bold select-none cursor-pointer p-1"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleCreateCylinder} className="space-y-4 text-left">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">ID/Code (Unique)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5kg-domestic"
                    value={newCylId}
                    onChange={(e) => setNewCylId(e.target.value)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Tariff Price (INR)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newCylPrice}
                    onChange={(e) => setNewCylPrice(parseInt(e.target.value) || 0)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Cylinder Asset Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 14 KG Domestic refiiled"
                  value={newCylName}
                  onChange={(e) => setNewCylName(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Brief Description</label>
                <input
                  type="text"
                  placeholder="e.g. Standard structural composite cylinder steel case body"
                  value={newCylDesc}
                  onChange={(e) => setNewCylDesc(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Initial Filled Qty</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newCylFilled}
                    onChange={(e) => setNewCylFilled(parseInt(e.target.value) || 0)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Initial Empty Shells</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newCylEmpty}
                    onChange={(e) => setNewCylEmpty(parseInt(e.target.value) || 0)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3 border-t border-[#ebeef3]">
                <button
                  type="button"
                  onClick={() => setShowAddCylinderModal(false)}
                  className="flex-1 py-3 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs uppercase cursor-pointer font-sans"
                >
                  Create Category Type
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog C: Edit Cylinder Model details */}
      {editingCylinder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl p-6 border border-[#c1c6d7]/30 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-[#ebeef3] pb-3 mb-4">
              <h3 className="font-extrabold text-base text-text-main flex items-center gap-1.5">
                <Edit2 className="w-5 h-5 text-primary-brand" /> Edit Stock Parameters ({editingCylinder.id.toUpperCase()})
              </h3>
              <button
                onClick={() => setEditingCylinder(null)}
                className="text-text-variant hover:text-text-main font-bold select-none cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditCylinder} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Cylinder Model Name</label>
                <input
                  type="text"
                  required
                  value={editCylName}
                  onChange={(e) => setEditCylName(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Description info</label>
                <input
                  type="text"
                  required
                  value={editCylDesc}
                  onChange={(e) => setEditCylDesc(e.target.value)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Price (INR)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={editCylPrice}
                  onChange={(e) => setEditCylPrice(parseInt(e.target.value) || 0)}
                  className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Current Filled Qty (Filled / Ready)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editCylFilled}
                    onChange={(e) => setEditCylFilled(parseInt(e.target.value) || 0)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#717786] uppercase tracking-wider block">Current Empty Qty (Empty Shells)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editCylEmpty}
                    onChange={(e) => setEditCylEmpty(parseInt(e.target.value) || 0)}
                    className="w-full h-11 px-3 border border-[#c1c6d7] rounded-xl text-xs sm:text-sm font-semibold text-text-main bg-surface-low"
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-3 border-t border-[#ebeef3]">
                <button
                  type="button"
                  onClick={() => setEditingCylinder(null)}
                  className="flex-1 py-3 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1 px-3 bg-primary-brand hover:bg-primary-container text-white font-bold rounded-xl text-xs uppercase cursor-pointer font-sans"
                >
                  Save Modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* dialog Confirmation deletion modal */}
      {cylinderToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 border border-[#c1c6d7]/30">
            <div className="flex items-start gap-3 mt-1.5 mb-4">
              <div className="p-3 bg-red-50 rounded-full shrink-0">
                <AlertCircle className="w-6 h-6 text-red-650 animate-pulse text-red-600" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-text-main">Remove from Catalog?</h3>
                <p className="text-[#717786] text-xs font-semibold">Delete stock type registration key: {cylinderToDelete.name} ({cylinderToDelete.id})?</p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setCylinderToDelete(null)}
                className="flex-1 py-3 bg-surface-low hover:bg-[#e0e3e8] text-text-main font-bold rounded-xl text-xs uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCylinder(cylinderToDelete.id);
                  setCylinderToDelete(null);
                }}
                className="flex-1 py-1 px-3 bg-red-650 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs uppercase cursor-pointer font-sans"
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
