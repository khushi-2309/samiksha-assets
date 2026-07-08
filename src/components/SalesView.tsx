import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp, 
  Search, 
  ChevronRight, 
  FileText, 
  ClipboardList, 
  CheckCircle2, 
  Trash2, 
  AlertTriangle, 
  History, 
  BookOpen, 
  Database, 
  Download, 
  Upload, 
  ShieldCheck, 
  ShoppingBag,
  User,
  ArrowRight,
  Check,
  ShoppingCart,
  Landmark,
  Sparkles,
  Receipt,
  Coins,
  Send,
  Mail,
  MessageSquare,
  Smartphone
} from 'lucide-react';
import { CylinderAsset, Transaction, CylinderType, AccessoryItem } from '../types';

interface SalesViewProps {
  cylinders: CylinderAsset[];
  transactions: Transaction[];
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
  totalSales: number;
  onDeleteTransaction: (id: string) => void;
  onImportTransactions?: (txs: Transaction[]) => void;
  accessories: AccessoryItem[];
}

export default function SalesView({
  cylinders,
  transactions,
  onAddTransaction,
  totalSales,
  onDeleteTransaction,
  onImportTransactions,
  accessories,
}: SalesViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [itemCategory, setItemCategory] = useState<'cylinder' | 'accessory'>('cylinder');
  const [selectedType, setSelectedType] = useState<CylinderType>(() => cylinders[0]?.id || '4');
  const [selectedAccessoryId, setSelectedAccessoryId] = useState<string>(() => accessories[0]?.id || 'acc-1');
  const [qty, setQty] = useState<number>(1);
  const [isDefective, setIsDefective] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI' | 'Pending'>('Cash');
  const [amount, setAmount] = useState<number>(975);
  const [activeInvoice, setActiveInvoice] = useState<Transaction | null>(null);
  const [transactionToDelete, setTransactionToDelete] = useState<Transaction | null>(null);
  
  // States for sending bill directly to customer
  const [sendDirectToCustomer, setSendDirectToCustomer] = useState(false);
  const [deliveryChannel, setDeliveryChannel] = useState<'WhatsApp' | 'SMS' | 'Email'>('WhatsApp');
  const [customerContact, setCustomerContact] = useState('');
  const [showDeliverySuccess, setShowDeliverySuccess] = useState(false);
  const [lastDeliveredContact, setLastDeliveredContact] = useState('');
  const [lastDeliveredChannel, setLastDeliveredChannel] = useState('');
  
  // Interactive sales ledger history states
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [historyFilterType, setHistoryFilterType] = useState<string>('all');

  // Export backup handler
  const handleExportBackup = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(transactions, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `samiksha_sales_ledger_history_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
    } catch (err) {
      alert('Failed to construct portable ledger payload: ' + err);
    }
  };

  // Import / restore backup handler
  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          // simple validation of fields
          const isValid = parsed.every(item => 
            typeof item === 'object' && 
            item !== null &&
            'customerName' in item &&
            'type' in item &&
            'quantity' in item &&
            'amount' in item &&
            'paymentMethod' in item
          );
          
          if (isValid) {
            if (onImportTransactions) {
              onImportTransactions(parsed);
              alert(`Successfully restored ${parsed.length} database logs into local history registry.`);
            } else {
              localStorage.setItem('samiksha_transactions', JSON.stringify(parsed));
              alert('Ledger registers restored into device persistent space! Refreshing system application to align records.');
              window.location.reload();
            }
          } else {
            alert('Integrity validation failed: File entries do not match standard transaction schema formats.');
          }
        } else {
          alert('Format mismatch: JSON backup must contain a flat list of transaction records.');
        }
      } catch (err) {
        alert('Parsing failure: Could not decode backup stream. Please load a valid ledger catalog.');
      }
    };
    fileReader.readAsText(files[0]);
  };

  // Find cylinder info
  const selectedCylinder = cylinders.find((c) => c.id === selectedType);
  const selectedAccessory = accessories.find((a) => a.id === selectedAccessoryId);

  const availableStock = itemCategory === 'cylinder'
    ? (selectedCylinder ? selectedCylinder.filled : 0)
    : (selectedAccessory ? (paymentMethod === 'UPI' ? selectedAccessory.qtyOnline : selectedAccessory.qtyOffline) : 0);

  const isOutOfStock = qty > availableStock;

  // Resolver helper for item names in invoice/tables
  const getItemName = (tx: Transaction) => {
    if (tx.itemCategory === 'accessory') {
      const acc = accessories.find(a => a.id === tx.type);
      return acc ? acc.name : tx.type;
    }
    const cyl = cylinders.find(c => c.id === tx.type);
    return cyl ? (tx.itemCategory === 'defective' ? `Defective: ${cyl.name}` : cyl.name) : tx.type;
  };

  // Auto-calculate amount when inputs change
  useEffect(() => {
    if (itemCategory === 'cylinder') {
      if (selectedCylinder) {
        setAmount(selectedCylinder.price * qty);
      }
    } else {
      if (selectedAccessory) {
        setAmount(selectedAccessory.rate * qty);
      }
    }
  }, [itemCategory, selectedType, selectedAccessoryId, qty, selectedCylinder, selectedAccessory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isOutOfStock) {
      alert('Cannot complete transaction: Insufficient stock level!');
      return;
    }

    if (sendDirectToCustomer && !customerContact.trim()) {
      alert(`Please enter a valid contact details for ${deliveryChannel}!`);
      return;
    }

    onAddTransaction({
      customerName,
      customerId: (Math.floor(Math.random() * 9000) + 1000).toString(),
      type: itemCategory === 'cylinder' ? selectedType : selectedAccessoryId,
      quantity: qty,
      amount: amount,
      paymentMethod: paymentMethod,
      itemCategory: itemCategory === 'cylinder' && isDefective ? 'defective' : itemCategory,
    });

    if (sendDirectToCustomer) {
      if (deliveryChannel.toLowerCase() === 'whatsapp') {
        const message = `*Samiksha Assets Receipt*\n\nHello ${customerName},\nThank you for your purchase.\n\n*Item:* ${itemCategory === 'cylinder' ? (selectedCylinder?.name || 'Cylinder') : (selectedAccessory?.name || 'Accessory')}\n*Quantity:* ${qty}\n*Amount:* ₹${amount}\n*Payment Mode:* ${paymentMethod}\n\nThank you for choosing Samiksha Assets!`;
        const encodedMessage = encodeURIComponent(message);
        let phone = customerContact.replace(/\D/g, '');
        if (phone.length === 10) phone = '91' + phone;
        window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank');
      } else {
        // Trigger the backend API to simulate sending SMS/Email
        fetch('/api/notifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            channel: deliveryChannel,
            contact: customerContact,
            transaction: {
              id: 'TX-NEW',
              amount: amount
            }
          })
        }).catch(err => console.error("Notification failed", err));
      }

      setLastDeliveredContact(customerContact);
      setLastDeliveredChannel(deliveryChannel);
      setShowDeliverySuccess(true);
      setTimeout(() => {
        setShowDeliverySuccess(false);
      }, 8000);
    } else {
      alert(`Outward sale registered successfully for ${customerName}!`);
    }

    // Clear form
    setCustomerName('');
    setQty(1);
    setPaymentMethod('Cash');
    setSendDirectToCustomer(false);
    setCustomerContact('');
  };

  const paymentColors = {
    Cash: 'bg-white text-amber-700 border-2 border-amber-500 font-bold',
    UPI: 'bg-white text-emerald-700 border-2 border-emerald-600 font-bold',
    Pending: 'bg-white text-red-700 border-2 border-red-500 font-bold',
  };

  return (
    <div className="space-y-6">
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-xs border border-[#ebeef3] flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black text-[#717786] uppercase tracking-widest">Total Defective Cylinders</p>
            <p className="text-3xl font-black text-slate-800">
              {(() => {
                return transactions
                  .filter(t => t.itemCategory === 'defective')
                  .reduce((sum, t) => sum + t.quantity, 0);
              })()}
            </p>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-2xl">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Premium POS Header block */}
      <div className="relative overflow-hidden bg-white p-6 rounded-3xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="absolute right-0 top-0 w-48 h-48 bg-radial-gradient from-slate-500/5 to-transparent rounded-full pointer-events-none -mr-12 -mt-12" />
        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-[#1e293b]/10 text-[#1e293b] rounded-xl">
              <Receipt className="w-5 h-5" />
            </span>
            <span className="text-xs font-black uppercase tracking-widest text-[#1e293b]">Point of Sale</span>
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">Record Outward Transactions</h2>
        </div>
        <div className="flex items-center gap-3 self-start md:self-auto shrink-0 relative z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-50 text-teal-700 rounded-2xl text-[10px] font-black uppercase tracking-wider border border-teal-100 shadow-2xs">
            <span className="w-2 h-2 bg-teal-500 rounded-full animate-ping"></span>
            <span>Billing Core Live</span>
          </span>
          <div className="flex gap-1">
            <label className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-200 transition-all cursor-pointer flex items-center justify-center" title="Import Portable Ledger JSON">
              <Upload className="w-3.5 h-3.5" />
              <input type="file" accept=".json" onChange={handleImportBackup} className="hidden" />
            </label>
            <button
              onClick={handleExportBackup}
              className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-200 transition-all cursor-pointer flex items-center justify-center"
              title="Export Ledger History JSON"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Sale Form / Ledger */}
        <section className="lg:col-span-7 bg-white rounded-3xl p-6 shadow-xs min-h-[500px] flex flex-col justify-between">
          <div>
            {/* Form Toggle Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 mb-6 gap-3">
              <h3 className="font-black text-xs text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#1e293b]" />
                {showHistoryPanel ? 'Stored Sales Ledger' : 'New Transaction Form'}
              </h3>
              <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl self-start sm:self-auto border border-slate-200/50">
                <button
                  type="button"
                  onClick={() => setShowHistoryPanel(false)}
                  className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                    !showHistoryPanel
                      ? 'bg-white text-[#1e293b] shadow-sm font-black'
                      : 'text-slate-500 hover:text-slate-900 font-bold'
                  }`}
                >
                  New Entry
                </button>
                <button
                  type="button"
                  onClick={() => setShowHistoryPanel(true)}
                  className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                    showHistoryPanel
                      ? 'bg-white text-[#1e293b] shadow-sm font-black'
                      : 'text-slate-500 hover:text-slate-900 font-bold'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Ledger ({transactions.length})</span>
                </button>
              </div>
            </div>

            {!showHistoryPanel ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                {showDeliverySuccess && (
                  <div className="bg-white border-2 border-emerald-500 text-emerald-900 p-4 rounded-2xl flex items-start gap-3 animate-fadeIn mb-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-xs font-black uppercase tracking-wider text-emerald-800">Bill Sent Directly to Customer!</p>
                      <p className="text-[11px] text-emerald-700/90 font-medium mt-0.5">
                        Transaction recorded. The electronic receipt has been dispatched to <strong className="font-extrabold">{lastDeliveredContact}</strong> via <strong className="font-extrabold">{lastDeliveredChannel}</strong> successfully.
                      </p>
                    </div>
                    <button 
                      type="button" 
                      onClick={() => setShowDeliverySuccess(false)}
                      className="text-emerald-500 hover:text-emerald-700 font-bold text-xs"
                    >
                      ✕
                    </button>
                  </div>
                )}

                {/* Category Selector Cards */}
                <div className="space-y-2">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Choose Sale Category</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setItemCategory('cylinder');
                        setQty(1);
                      }}
                      className={`p-4 rounded-2xl transition-all cursor-pointer flex items-center gap-3 text-left border-2 ${
                        itemCategory === 'cylinder'
                          ? 'bg-white border-primary-brand text-primary-brand ring-4 ring-primary-brand/5'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50/50'
                      }`}
                    >
                      <span className={`p-2 rounded-xl text-lg ${itemCategory === 'cylinder' ? 'bg-primary-brand text-white' : 'bg-slate-100 text-slate-500'}`}>
                        🔥
                      </span>
                      <div>
                        <p className="text-xs font-black">Gas Cylinder Sale</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">Commercial & domestic refills</p>
                      </div>
                    </button>



                    <button
                      type="button"
                      onClick={() => {
                        setItemCategory('accessory');
                        setQty(1);
                      }}
                      className={`p-4 rounded-2xl transition-all cursor-pointer flex items-center gap-3 text-left border-2 ${
                        itemCategory === 'accessory'
                          ? 'bg-white border-teal-600 text-teal-700 ring-4 ring-teal-600/5'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50/50'
                      }`}
                    >
                      <span className={`p-2 rounded-xl ${itemCategory === 'accessory' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                        <ShoppingBag className="w-4.5 h-4.5" />
                      </span>
                      <div>
                        <p className="text-xs font-black">Appliance & Parts</p>
                        <p className="text-[10px] text-slate-400 font-medium mt-0.5">Suraksha, hotplates & valves</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Customer Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Customer Info</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <input
                        type="text"
                        required
                        placeholder="Customer Name or Organization"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full h-12 pl-11 pr-4 rounded-2xl bg-slate-50/50 border border-slate-200 focus:border-[#1e293b] focus:bg-white focus:ring-4 focus:ring-[#1e293b]/5 outline-none text-sm font-semibold transition-all"
                      />
                    </div>
                  </div>

                  {/* Dynamic Selection Selector */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                      {itemCategory === 'cylinder' ? 'Cylinder Model' : 'Part SKU / Catalog'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg">
                        {itemCategory === 'cylinder' ? '📦' : '🔧'}
                      </span>
                      {itemCategory === 'cylinder' ? (
                        <>
                          <select
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value as CylinderType)}
                            className="w-full h-12 pl-11 pr-10 rounded-2xl bg-slate-50/50 border border-slate-200 focus:border-[#1e293b] focus:bg-white focus:ring-4 focus:ring-[#1e293b]/5 outline-none text-sm font-semibold transition-all cursor-pointer appearance-none"
                          >
                            {cylinders.map((cyl) => (
                              <option key={cyl.id} value={cyl.id}>
                                {cyl.name}
                              </option>
                            ))}
                          </select>
                          <label className="flex items-center gap-2 mt-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isDefective}
                              onChange={(e) => setIsDefective(e.target.checked)}
                              className="w-4 h-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
                            />
                            <span className="text-[10px] font-black text-red-700 uppercase tracking-wider">Mark as Defective</span>
                          </label>
                        </>
                      ) : (
                        <select
                          value={selectedAccessoryId}
                          onChange={(e) => setSelectedAccessoryId(e.target.value)}
                          className="w-full h-12 pl-11 pr-10 rounded-2xl bg-slate-50/50 border border-slate-200 focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-600/5 outline-none text-sm font-semibold transition-all cursor-pointer appearance-none"
                        >
                          {accessories.map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.name} (₹{acc.rate}/unit)
                            </option>
                          ))}
                        </select>
                      )}
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        ▼
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Quantity Input */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quantity (Units)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={qty}
                      onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                      className="w-full h-12 px-4 rounded-2xl bg-slate-50/50 border border-slate-200 focus:border-[#1e293b] focus:bg-white focus:ring-4 focus:ring-[#1e293b]/5 outline-none text-sm font-semibold transition-all"
                    />
                    <div className="flex items-center gap-1.5 mt-1 px-1">
                      <span className={`w-2 h-2 rounded-full ${isOutOfStock ? 'bg-red-500 animate-pulse' : 'bg-teal-500'}`} />
                      <p className={`text-[10px] font-black uppercase tracking-wider ${isOutOfStock ? 'text-red-600' : 'text-slate-400'}`}>
                        On-Site: {availableStock} Units
                      </p>
                    </div>
                  </div>

                  {/* Payment Dropdown */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment Type</label>
                    <div className="relative">
                      <select
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value as any)}
                        className="w-full h-12 px-4 pr-10 rounded-2xl bg-slate-50/50 border border-slate-200 focus:border-[#1e293b] focus:bg-white focus:ring-4 focus:ring-[#1e293b]/5 outline-none text-sm font-semibold transition-all cursor-pointer appearance-none"
                      >
                        <option value="Cash">💵 Cash Settlement</option>
                        <option value="UPI">📱 Digital UPI Gateway</option>
                        <option value="Pending">⏳ Pending Credit</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* Manual Amount override */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sale Amount (₹)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">₹</span>
                      <input
                        type="number"
                        required
                        value={amount}
                        onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                        className="w-full h-12 pl-8 pr-4 rounded-2xl bg-slate-50/50 border border-slate-200 focus:border-[#1e293b] focus:bg-white focus:ring-4 focus:ring-[#1e293b]/5 outline-none text-sm font-bold transition-all text-slate-800"
                      />
                    </div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider ml-1">Auto-computed but editable</span>
                  </div>
                </div>

                {/* Direct Bill Delivery Option */}
                <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 bg-[#1e293b]/10 text-[#1e293b] rounded-xl">
                        <Send className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="text-xs font-black text-slate-700">Send Bill Directly to Customer</p>
                        <p className="text-[10px] text-slate-400 font-bold">Transmit electronic invoice after completing sale</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={sendDirectToCustomer} 
                        onChange={(e) => setSendDirectToCustomer(e.target.checked)}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#1e293b]" />
                    </label>
                  </div>

                  {sendDirectToCustomer && (
                    <div className="pt-3 border-t border-slate-200/50 space-y-3 animate-fadeIn">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setDeliveryChannel('WhatsApp');
                            setCustomerContact('');
                          }}
                          className={`flex-1 h-9 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 border ${
                            deliveryChannel === 'WhatsApp'
                              ? 'bg-teal-600 border-teal-600 text-white shadow-xs font-black'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 font-bold'
                          }`}
                        >
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeliveryChannel('SMS');
                            setCustomerContact('');
                          }}
                          className={`flex-1 h-9 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 border ${
                            deliveryChannel === 'SMS'
                              ? 'bg-[#1e293b] border-[#1e293b] text-white shadow-xs font-black'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 font-bold'
                          }`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>SMS</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeliveryChannel('Email');
                            setCustomerContact('');
                          }}
                          className={`flex-1 h-9 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 border ${
                            deliveryChannel === 'Email'
                              ? 'bg-purple-600 border-purple-600 text-white shadow-xs font-black'
                              : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50 font-bold'
                          }`}
                        >
                          <Mail className="w-3.5 h-3.5" />
                          <span>Email</span>
                        </button>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                          {deliveryChannel === 'Email' ? 'Email Address' : `${deliveryChannel} Contact Number`}
                        </label>
                        <div className="relative">
                          {deliveryChannel === 'Email' ? (
                            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                          ) : (
                            <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                          )}
                          <input
                            type={deliveryChannel === 'Email' ? 'email' : 'tel'}
                            required
                            placeholder={deliveryChannel === 'Email' ? 'customer@example.com' : 'e.g. +91 98765 43210'}
                            value={customerContact}
                            onChange={(e) => setCustomerContact(e.target.value)}
                            className="w-full h-11 pl-10 pr-4 rounded-xl bg-white border border-slate-200 focus:border-[#1e293b] focus:ring-4 focus:ring-[#1e293b]/5 outline-none text-xs font-semibold transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Real-time stock alerts */}
                {isOutOfStock && (
                  <div className="bg-white text-red-950 p-4 rounded-2xl flex items-start gap-3 border-2 border-red-500 animate-shake">
                    <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-black uppercase tracking-wider text-red-800">Inadequate Stock Warning</p>
                      <p className="text-[11px] text-red-700/90 font-medium mt-0.5">
                        The requested quantity of {qty} exceeds our current on-hand warehouse level ({availableStock} units). Please lower the quantity or record an inward dispatch to settle the balance.
                      </p>
                    </div>
                  </div>
                )}
              </form>
            ) : (
              <div className="space-y-4">
                {/* Search & Filter section inside local Ledger Panel */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search customer, ID, model..."
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      className="w-full h-11 pl-11 pr-4 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-[#1e293b]/5 focus:border-[#1e293b] outline-none text-xs font-bold bg-slate-50/50 focus:bg-white"
                    />
                  </div>
                  <div className="relative">
                    <select
                      value={historyFilterType}
                      onChange={(e) => setHistoryFilterType(e.target.value)}
                      className="h-11 pl-4 pr-10 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-[#1e293b]/5 focus:border-[#1e293b] outline-none text-xs font-bold bg-slate-50/50 cursor-pointer appearance-none"
                    >
                      <option value="all">All Product Items</option>
                      <optgroup label="Cylinders">
                        {cylinders.map((cyl) => (
                          <option key={cyl.id} value={cyl.id}>
                            {cyl.name}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Accessories">
                        {accessories.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
                      ▼
                    </div>
                  </div>
                </div>

                {/* Scrollable ledger list body */}
                <div className="max-h-[350px] overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100">
                  {transactions.filter((tx) => {
                    const matchesSearch = tx.customerName.toLowerCase().includes(historySearch.toLowerCase()) || 
                                          tx.id.toLowerCase().includes(historySearch.toLowerCase()) ||
                                          (tx.customerId || '').toLowerCase().includes(historySearch.toLowerCase());
                    const matchesType = historyFilterType === 'all' || tx.type === historyFilterType;
                    return matchesSearch && matchesType;
                  }).length === 0 ? (
                    <div className="text-center py-16 text-slate-400 space-y-3">
                      <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                        <Database className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-black uppercase tracking-widest text-slate-600">No matching logs registered</p>
                      <p className="text-[10px] text-slate-500 max-w-xs mx-auto">Record outward receipts to automatically populate this live ledger log.</p>
                    </div>
                  ) : (
                    transactions.filter((tx) => {
                      const matchesSearch = tx.customerName.toLowerCase().includes(historySearch.toLowerCase()) || 
                                            tx.id.toLowerCase().includes(historySearch.toLowerCase()) ||
                                            (tx.customerId || '').toLowerCase().includes(historySearch.toLowerCase());
                      const matchesType = historyFilterType === 'all' || tx.type === historyFilterType;
                      return matchesSearch && matchesType;
                    }).map((tx, idx) => (
                      <div key={tx.id} className={`pt-3.5 flex items-center justify-between gap-3 ${idx === 0 ? 'border-none pt-0' : ''}`}>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-sm text-slate-800 truncate">{tx.customerName}</span>
                            <span className="text-[9px] font-black text-slate-400 px-1.5 py-0.5 bg-slate-100 rounded-md shrink-0">#{tx.customerId}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 font-bold">
                            <span className={`${tx.itemCategory === 'accessory' ? 'text-teal-700 bg-teal-50 border border-teal-100' : 'text-[#1e293b] bg-[#1e293b]/5 border border-[#1e293b]/10'} font-black px-2 py-0.5 rounded-lg`}>
                              {getItemName(tx)}
                            </span>
                            <span>•</span>
                            <span className="bg-slate-50 px-1.5 py-0.5 rounded-md text-slate-400">{tx.quantity} pcs</span>
                            <span>•</span>
                            <span>{tx.date}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="text-right">
                            <p className="font-black text-sm text-slate-800">₹{tx.amount.toLocaleString()}</p>
                            <span className={`inline-block text-[8px] font-black uppercase tracking-widest px-2 py-0.5 mt-1 rounded-lg ${paymentColors[tx.paymentMethod]}`}>
                              {tx.paymentMethod}
                            </span>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-slate-100">
                            <button
                              type="button"
                              onClick={() => setActiveInvoice(tx)}
                              title="Print Invoice Receipt"
                              className="p-1.5 text-slate-500 hover:text-[#1e293b] hover:bg-white hover:shadow-xs rounded-lg transition-all cursor-pointer"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setTransactionToDelete(tx)}
                              title="Delete Ledger Log"
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-white hover:shadow-xs rounded-lg transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {!showHistoryPanel && (
            <div className="pt-6 border-t border-slate-100" />
          )}
        </section>

        {/* RIGHT COLUMN: Interactive Live POS Receipt Checkout */}
        <div className="lg:col-span-5 space-y-6">
          {/* Thermal Receipt Paper Effect Ticket */}
          <div className="relative bg-white rounded-3xl shadow-none border-none overflow-hidden flex flex-col">
            <div className="p-6 flex-1 space-y-5">
              {/* Receipt Header */}
              <div className="text-center space-y-1.5 pb-4 pt-2">
                <p className="text-sm font-black uppercase tracking-wider text-slate-700">Transaction Bill Invoice</p>
                <p className="text-[10px] text-slate-500 font-medium">Authorized Distribution Point • IN-DL</p>
              </div>

              {/* Receipt Details */}
              <div className="space-y-2 text-xs font-mono text-slate-600 bg-slate-50/50 p-4 rounded-2xl">
                <div className="flex justify-between">
                  <span className="text-slate-400">CUSTOMER:</span>
                  <span className="font-extrabold text-slate-800 uppercase truncate max-w-[180px]">
                    {customerName || 'N/A (Input Required)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">BILL NO:</span>
                  <span className="font-bold text-slate-800">#POS-{(Math.floor(Math.random() * 90000) + 10000)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">PAY MODE:</span>
                  <span className="font-black text-slate-800 uppercase">{paymentMethod}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CATEGORY:</span>
                  <span className="font-bold text-slate-800 uppercase">{itemCategory}</span>
                </div>
              </div>

              {/* Receipt Items Details */}
              <div className="space-y-2.5">
                <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  <span>Particulars</span>
                  <span>Qty × Rate</span>
                  <span className="text-right">Total (₹)</span>
                </div>
                <div className="h-px bg-dashed bg-slate-200" />
                
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span className="truncate max-w-[140px]">
                    {itemCategory === 'cylinder'
                      ? (cylinders.find(c => c.id === selectedType)?.name || 'Unknown Cylinder')
                      : (accessories.find(a => a.id === selectedAccessoryId)?.name || 'Unknown Part')
                    }
                  </span>
                  <span className="font-medium text-slate-500">
                    {qty} pcs × ₹{itemCategory === 'cylinder'
                      ? (cylinders.find(c => c.id === selectedType)?.price || 0)
                      : (accessories.find(a => a.id === selectedAccessoryId)?.rate || 0)
                    }
                  </span>
                  <span className="text-right font-black text-slate-950">
                    ₹{amount.toLocaleString()}
                  </span>
                </div>

                <div className="h-px bg-dashed bg-slate-200" />
              </div>

              {/* Simulated Barcode */}
              <div className="flex flex-col items-center justify-center pt-2 space-y-1">
                <div className="flex items-center gap-[1px] h-10 w-full max-w-[200px] overflow-hidden justify-center bg-white">
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[3px] h-full bg-slate-950" />
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[2px] h-full bg-slate-950" />
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[4px] h-full bg-slate-950" />
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[2px] h-full bg-slate-950" />
                  <div className="w-[3px] h-full bg-slate-950" />
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[2px] h-full bg-slate-950" />
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[4px] h-full bg-slate-950" />
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[3px] h-full bg-slate-950" />
                  <div className="w-[1px] h-full bg-slate-950" />
                  <div className="w-[2px] h-full bg-slate-950" />
                </div>
                <span className="text-[8px] font-mono text-slate-400 font-bold uppercase tracking-widest">SAMIKSHA-TICKET-VALID</span>
              </div>

              {/* Live Ticket Errors/Status Display */}
              <div className="border-t border-slate-100 pt-4">
                {!customerName ? (
                  <div className="p-3 bg-white text-amber-800 rounded-xl text-center text-[10px] font-black uppercase tracking-wider border-2 border-amber-500">
                    ⚠️ Please input customer name to enable ticket
                  </div>
                ) : isOutOfStock ? (
                  <div className="p-3 bg-white text-red-800 rounded-xl text-center text-[10px] font-black uppercase tracking-wider border-2 border-red-500">
                    ⚠️ Out of stock! Refusal of billing
                  </div>
                ) : (
                  <div className="bg-slate-100/90 text-slate-800 p-4 rounded-2xl flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Amount Authorized</span>
                    <div className="flex justify-between items-baseline mt-1">
                      <h4 className="text-2xl font-black text-teal-700">₹{amount.toLocaleString()}</h4>
                      <span className="text-[10px] text-teal-700 font-extrabold uppercase tracking-widest flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Checked & Ready
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Print/Checkout Bottom bar */}
            {!showHistoryPanel && (
              <div className="p-4 bg-slate-50 border-t border-slate-100">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={isOutOfStock || !customerName}
                  className="w-full h-12 bg-teal-600 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed hover:bg-teal-700 text-white font-bold rounded-2xl shadow-sm transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-widest"
                >
                  <span>Complete Sale & Sync Stock</span>
                  <CheckCircle className="w-4.5 h-4.5" />
                </button>
              </div>
            )}
          </div>

          {/* Today's Sales Summary card */}
          <section className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs relative overflow-hidden">
            <div className="absolute right-0 top-0 translate-y-4 translate-x-4 opacity-5 pointer-events-none">
              <ClipboardList className="w-36 h-36" />
            </div>
            
            <div className="relative z-10 space-y-3">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Revenue Today</span>
              <h2 className="text-slate-800 text-2xl font-black tracking-tight flex items-baseline gap-1">
                ₹{totalSales.toLocaleString()}{' '}
                <span className="text-xs font-semibold text-slate-400">Total Settlement</span>
              </h2>

              <div className="border-t border-slate-100 pt-3 mt-1.5">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-extrabold text-slate-600">
                    {cylinders.find((c) => c.category === 'Domestic')?.name || 'Domestic Stock'}
                  </span>
                  <span className="text-xs font-black text-primary-brand">
                    {cylinders.find((c) => c.category === 'Domestic')?.filled || 0}/540
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-primary-brand rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          ((cylinders.find((c) => c.category === 'Domestic')?.filled || 1) / 540) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* RECENT TRANSACTIONS LEDGER TABLE VIEW */}
        <section className="lg:col-span-12 mt-2">
          <div className="bg-white rounded-3xl shadow-xs overflow-hidden">
            <div className="px-6 py-4 bg-slate-50/50 flex justify-between items-center border-b border-slate-200">
              <h3 className="font-black text-xs text-slate-800 uppercase tracking-widest flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary-brand" /> Recent Outward Transactions
              </h3>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-lg">
                {transactions.length} items logged today
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead className="bg-slate-50">
                  <tr className="border-b border-slate-200 text-slate-400 font-black text-[10px] uppercase tracking-wider">
                    <th className="px-6 py-4 font-black">Date / Time</th>
                    <th className="px-6 py-4 font-black">Customer ID</th>
                    <th className="px-6 py-4 font-black">Model Type</th>
                    <th className="px-6 py-4 font-black text-center">Qty</th>
                    <th className="px-6 py-4 font-black text-right">Amount</th>
                    <th className="px-6 py-4 font-black text-center">Payment</th>
                    <th className="px-6 py-4 font-black text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 text-xs font-semibold text-slate-400">{tx.date}</td>
                      <td className="px-6 py-4 font-extrabold text-slate-800 text-sm">
                        <div className="flex flex-col">
                          <span>{tx.customerName}</span>
                          <span className="text-[10px] text-slate-400 font-bold tracking-wider">CUST ID: #{tx.customerId}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-bold text-slate-700">
                        <span className={`inline-block px-2 py-1 rounded-lg ${
                          tx.itemCategory === 'accessory' ? 'bg-teal-50 text-teal-700' : 'bg-slate-100 text-slate-800'
                        }`}>
                          {getItemName(tx)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-black text-sm text-slate-800">{tx.quantity} pcs</td>
                      <td className="px-6 py-4 text-right font-black text-sm text-[#1e293b]">
                        ₹{tx.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${paymentColors[tx.paymentMethod]}`}>
                          {tx.paymentMethod}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => setActiveInvoice(tx)}
                            title="Print Invoice Receipt"
                            className="p-1.5 text-slate-500 hover:text-[#1e293b] hover:bg-slate-100 rounded-lg transition-all active:scale-90 cursor-pointer"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setTransactionToDelete(tx)}
                            title="Delete Transaction"
                            className="p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700 rounded-lg transition-all active:scale-90 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-6 py-12 text-center text-slate-400 font-bold text-sm">
                        No transactions registered yet. Complete a checkout above to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* Styled Invoice Receipt Modal */}
      {activeInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-slate-100 text-slate-800 p-5 flex justify-between items-center print:hidden border-b border-slate-200">
              <h3 className="font-extrabold text-sm tracking-wider uppercase flex items-center gap-2 text-slate-700">
                <Receipt className="w-4 h-4 text-slate-500" /> Invoice Tax Invoice
              </h3>
              <button
                onClick={() => setActiveInvoice(null)}
                className="text-slate-400 hover:text-slate-700 font-bold select-none cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>
            {/* Printable Area */}
            <div className="p-6 space-y-6 font-mono text-xs text-slate-700">
              <div className="text-center space-y-1 pb-4 border-b border-dashed border-slate-300">
                <h2 className="font-black text-base tracking-wider uppercase text-slate-900">SAMIKSHA ASSETS</h2>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Authorized Gas Agency</p>
                <p className="text-[10px] text-slate-400">GSTIN: 07AAAAA1111A1Z1</p>
                <p className="text-[10px] text-slate-500">Tel: +91 98765 43210</p>
              </div>

              <div className="space-y-1.5 py-1 text-slate-600">
                <div className="flex justify-between">
                  <span>INVOICE ID:</span>
                  <span className="font-bold text-slate-900">{activeInvoice.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>DATE/TIME:</span>
                  <span className="font-semibold text-slate-900">{activeInvoice.date}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUSTOMER:</span>
                  <span className="font-bold text-slate-900 uppercase">{activeInvoice.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span>CUSTOMER ID:</span>
                  <span>#GAS-{activeInvoice.customerId}</span>
                </div>
              </div>

              <div className="border-t border-b border-dashed border-slate-300 py-3 space-y-2">
                <div className="flex justify-between font-black text-slate-400 uppercase text-[10px]">
                  <span>Item description</span>
                  <span className="w-12 text-center">QTY</span>
                  <span className="w-20 text-right">PRICE (₹)</span>
                </div>
                <div className="flex justify-between font-bold text-slate-800">
                  <span className="max-w-[140px] truncate">
                    {getItemName(activeInvoice)}
                  </span>
                  <span className="w-12 text-center text-slate-600 font-medium">{activeInvoice.quantity}</span>
                  <span className="w-20 text-right">
                    {(activeInvoice.amount / activeInvoice.quantity).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-right font-semibold pt-1">
                <div className="flex justify-between text-sm font-black text-slate-900">
                  <span>TOTAL PAID:</span>
                  <span className="text-[#1e293b] text-lg">₹{activeInvoice.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>PAYMENT METHOD:</span>
                  <span className="uppercase text-emerald-600 font-extrabold">{activeInvoice.paymentMethod}</span>
                </div>
              </div>

              {/* Barcode inside print view */}
              <div className="flex flex-col items-center justify-center pt-3 border-t border-dashed border-slate-200">
                <div className="flex items-center gap-[1px] h-8 w-full max-w-[160px] overflow-hidden justify-center bg-white">
                  <div className="w-[1px] h-full bg-slate-900" />
                  <div className="w-[3px] h-full bg-slate-900" />
                  <div className="w-[1px] h-full bg-slate-900" />
                  <div className="w-[2px] h-full bg-slate-900" />
                  <div className="w-[1px] h-full bg-slate-900" />
                  <div className="w-[3px] h-full bg-slate-900" />
                  <div className="w-[1px] h-full bg-slate-900" />
                  <div className="w-[2px] h-full bg-slate-900" />
                </div>
                <span className="text-[8px] font-mono text-slate-400 mt-1 uppercase font-bold tracking-widest">TRANSACTION SECURE COPY</span>
              </div>

              <div className="text-center pt-4 text-[9px] text-slate-400 space-y-0.5">
                <p className="font-bold uppercase text-slate-600">Thank you for your patronage!</p>
                <p>Computer-generated tax transaction record.</p>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-100 flex gap-3 print:hidden">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" /> Print Ticket
              </button>
              <button
                type="button"
                onClick={() => setActiveInvoice(null)}
                className="w-24 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs tracking-wider uppercase cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Transaction Deletion Confirmation Modal */}
      {transactionToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl p-6 border border-slate-200">
            <div className="flex items-start gap-3 mt-1.5 mb-4">
              <div className="p-3 bg-red-50 rounded-full shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600 animate-pulse" />
              </div>
              <div>
                <h3 className="font-black text-base text-slate-800 tracking-tight">Remove Outward Log?</h3>
                <p className="text-slate-500 text-xs font-semibold mt-0.5">
                  Are you sure you want to delete this outward transaction log entry? This will permanently remove it from the ledger history.
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 mb-5 space-y-1">
              <p className="text-sm font-black text-slate-800 uppercase">{transactionToDelete.customerName}</p>
              <p className="text-xs text-slate-400 font-bold">Tx ID: {transactionToDelete.id}</p>
              <div className="flex justify-between text-xs font-bold pt-1.5 border-t border-dashed border-slate-200 mt-1.5">
                <span className="text-slate-500">Amount:</span>
                <span className="font-black text-red-600">₹{transactionToDelete.amount.toLocaleString()}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setTransactionToDelete(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs uppercase tracking-widest transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteTransaction(transactionToDelete.id);
                  alert(`Transaction ID ${transactionToDelete.id} for "${transactionToDelete.customerName}" successfully removed.`);
                  setTransactionToDelete(null);
                }}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl text-xs uppercase tracking-widest transition-colors cursor-pointer"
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
