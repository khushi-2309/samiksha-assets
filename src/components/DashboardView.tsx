import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  TrendingUp, 
  Package, 
  ArrowRight, 
  HelpCircle, 
  ShieldCheck, 
  Truck, 
  PlusCircle, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  Activity, 
  Zap, 
  TrendingDown, 
  ChevronRight, 
  Navigation, 
  User, 
  FileText,
  IndianRupee,
  Share2,
  MapPin,
  Database,
  ShoppingBag,
  Trash2,
  Sparkles
} from 'lucide-react';
import { CylinderAsset, Transaction } from '../types';

interface DashboardViewProps {
  cylinders: CylinderAsset[];
  totalDues: number;
  totalSales: number;
  transactions: Transaction[];
  onRestock: (cylinderId: string, amount: number) => void;
  onAddTransaction: (transaction: Omit<Transaction, 'id' | 'date'>) => void;
  onNavigateToTab: (tab: 'home' | 'inventory' | 'sales' | 'dues' | 'staff' | 'reports' | 'profile' | 'accessories') => void;
  restockLogs: any[];
  onAddRestockLog: (log: any) => void;
}

export default function DashboardView({
  cylinders,
  totalDues,
  totalSales,
  transactions,
  onRestock,
  onAddTransaction,
  onNavigateToTab,
  restockLogs,
  onAddRestockLog
}: DashboardViewProps) {
  const [showLogModal, setShowLogModal] = useState(false);
  const [logType, setLogType] = useState<string>(() => cylinders[0]?.id || '4');
  const [logQty, setLogQty] = useState<number>(50);
  const [logSuccess, setLogSuccess] = useState(false);

  // We can read local accessories to show a summary card!
  const [localAccSummary, setLocalAccSummary] = useState<{ totalQty: number; totalAmt: number }>({ totalQty: 0, totalAmt: 0 });

  useEffect(() => {
    const saved = localStorage.getItem('samiksha_accessories');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const totalQty = parsed.reduce((sum, item) => sum + (item.qtyOffline || 0) + (item.qtyOnline || 0), 0);
          const totalAmt = parsed.reduce((sum, item) => sum + (((item.qtyOffline || 0) + (item.qtyOnline || 0)) * (item.rate || 0)), 0);
          setLocalAccSummary({ totalQty, totalAmt });
        }
      } catch (e) {
        // Safe bypass
      }
    }
  }, []);
  
  // States for Adding a Customer Sale
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [selectedType, setSelectedType] = useState<string>(() => cylinders[0]?.id || '4');
  const [qty, setQty] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<'Cash' | 'UPI' | 'Pending'>('Cash');
  const [amount, setAmount] = useState<number>(0);
  const [addCustomerSuccess, setAddCustomerSuccess] = useState(false);

  const [activeChartTab, setActiveChartTab] = useState<'weekly' | 'recent'>('weekly');
  const [showGPSModal, setShowGPSModal] = useState(false);
  const [currentDateTime, setCurrentDateTime] = useState<Date>(new Date());

  // Real-time clock synchronization
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date());
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Calculate dynamic stats
  const totalFilled = cylinders.reduce((acc, c) => acc + c.filled, 0);
  const totalEmpty = cylinders.reduce((acc, c) => acc + c.empty, 0);
  const totalCapacity = cylinders.reduce((acc, c) => acc + c.filled + c.empty, 0);
  const reserveOkPercent = totalCapacity > 0 ? Math.round((totalFilled / totalCapacity) * 100) : 0;

  const totalStock = totalFilled;

  // Find cylinder info dynamically
  const domesticCyl = cylinders.find((c) => c.id === '4') || cylinders.find((c) => c.category === 'Domestic') || cylinders[0];
  const commercialCyl = cylinders.find((c) => c.id === '6') || cylinders.find((c) => c.category === 'Commercial') || cylinders[1];

  // SVG Chart states and values (calculated dynamically from real transactions list)
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const todayDayIndex = new Date().getDay();
  const todayDayName = daysOfWeek[todayDayIndex]; // e.g. 'Tue' or 'Mon'

  const getDayNameFromDateString = (dateStr: string): string | null => {
    const lDate = dateStr.toLowerCase();
    if (lDate.includes('today')) {
      return daysOfWeek[new Date().getDay()];
    }
    if (lDate.includes('yesterday')) {
      return daysOfWeek[(new Date().getDay() + 6) % 7];
    }
    if (lDate.includes('mon')) return 'Mon';
    if (lDate.includes('tue')) return 'Tue';
    if (lDate.includes('wed')) return 'Wed';
    if (lDate.includes('thu')) return 'Thu';
    if (lDate.includes('fri')) return 'Fri';
    if (lDate.includes('sat')) return 'Sat';
    if (lDate.includes('sun')) return 'Sun';
    return null;
  };

  const dynamicSalesMap: { [key: string]: number } = {
    'Mon': 0,
    'Tue': 0,
    'Wed': 0,
    'Thu': 0,
    'Fri': 0,
    'Sat': 0,
    'Sun': 0
  };

  // Populate dynamic sales map based on real transactions list
  transactions.forEach((tx) => {
    const day = getDayNameFromDateString(tx.date);
    if (day && day in dynamicSalesMap) {
      dynamicSalesMap[day] += tx.amount;
    }
  });

  const maxSalesVal = Math.max(...Object.values(dynamicSalesMap));
  const chartMaxLimit = Math.max(10000, Math.ceil(maxSalesVal / 10000) * 10000);
  const chartMinLimit = 0;
  
  const getYForSales = (val: number) => {
    const topY = 30;    // Coordinate on SVG for peak limit
    const bottomY = 190; // Coordinate on SVG for floor limit
    if (val <= chartMinLimit) return bottomY;
    if (val >= chartMaxLimit) return topY;
    return bottomY - ((val - chartMinLimit) / (chartMaxLimit - chartMinLimit)) * (bottomY - topY);
  };

  const xCoords = [50, 120, 190, 260, 330, 400, 470];
  const chartDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const chartData = chartDays.map((day, idx) => {
    const salesVal = dynamicSalesMap[day];
    return {
      day,
      sales: salesVal,
      x: xCoords[idx],
      y: getYForSales(salesVal)
    };
  });

  const [hoveredPoint, setHoveredPoint] = useState<{ day: string; sales: number; x: number; y: number } | null>(null);

  // Smooth SVG Bezier curves builder
  let curvePath = `M ${chartData[0].x},${chartData[0].y}`;
  for (let i = 0; i < chartData.length - 1; i++) {
    const curr = chartData[i];
    const next = chartData[i + 1];
    const cpX = (curr.x + next.x) / 2;
    const cpY = (curr.y + next.y) / 2;
    curvePath += ` Q ${cpX},${cpY} ${next.x},${next.y}`;
  }
  const areaPath = `${curvePath} L ${chartData[chartData.length - 1].x},225 L ${chartData[0].x},225 Z`;

  const peakDayObj = [...chartData].reduce((max, pt) => pt.sales > max.sales ? pt : max, chartData[0]);
  const peakDayFullName = peakDayObj.day === 'Mon' ? 'Monday' : 
                          peakDayObj.day === 'Tue' ? 'Tuesday' : 
                          peakDayObj.day === 'Wed' ? 'Wednesday' : 
                          peakDayObj.day === 'Thu' ? 'Thursday' : 
                          peakDayObj.day === 'Fri' ? 'Friday' : 
                          peakDayObj.day === 'Sat' ? 'Saturday' : 'Sunday';

  // Read profile information from localStorage
  const savedProfile = localStorage.getItem('samiksha_profile_info');
  const profile = savedProfile ? JSON.parse(savedProfile) : { name: 'Rajesh Kumar', companyName: 'Samiksha Gas Agency' };

  // Auto-calculate amount for customer modal
  useEffect(() => {
    const selectedCylinder = cylinders.find((c) => c.id === selectedType);
    if (selectedCylinder) {
      setAmount(selectedCylinder.price * qty);
    }
  }, [selectedType, qty, cylinders]);

  const handleCustomerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedCylinder = cylinders.find((c) => c.id === selectedType);
    const availableStock = selectedCylinder ? selectedCylinder.filled : 0;
    
    if (qty > availableStock) {
      alert(`Cannot complete transaction: Insufficient stock level! (Available: ${availableStock} units)`);
      return;
    }

    onAddTransaction({
      customerName,
      customerId: (Math.floor(Math.random() * 9000) + 1000).toString(),
      type: selectedType,
      quantity: qty,
      amount: amount,
      paymentMethod: paymentMethod,
    });

    setAddCustomerSuccess(true);
    setTimeout(() => {
      setAddCustomerSuccess(false);
      setShowAddCustomerModal(false);
      // Clear components
      setCustomerName('');
      setQty(1);
      setPaymentMethod('Cash');
    }, 1500);
  };

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRestock(logType, logQty);

    // Create new restock log for real-time inventory synchronization
    const newLog = {
      id: 'RST-' + (Math.floor(Math.random() * 9000) + 1000),
      type: logType,
      name: cylinders.find(c => c.id === logType)?.name || `Cylinder ${logType}`,
      quantity: logQty,
      date: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    onAddRestockLog(newLog);

    setLogSuccess(true);
    setTimeout(() => {
      setLogSuccess(false);
      setShowLogModal(false);
    }, 1500);
  };

  // Format date correctly
  const formattedDate = currentDateTime.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const formattedTime = currentDateTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Simulated truck dispatches
  const deliveries = [
    { id: 'TRK-09', driver: 'Sohan Singh', cargo: '14 KG Domestic refiiled', qty: 90, status: 'In Transit', progress: 75, eta: '15 mins' },
    { id: 'TRK-03', driver: 'Vikram Singh', cargo: '19 KG Commercial', qty: 45, status: 'Unloading', progress: 95, eta: '5 mins' },
    { id: 'TRK-07', driver: 'Amit Verma', cargo: '14 KG Domestic (SV)', qty: 15, status: 'Dispatched', progress: 20, eta: '45 mins' },
  ];

  return (
    <div className="space-y-4">
      
      {/* Dynamic Header & Administrative greeting */}
      <header className="bg-white rounded-3xl p-4 md:p-6 shadow-xs flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 text-left">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <p className="text-text-variant/80 text-xs font-semibold">{profile.companyName}</p>
          </div>
          <h1 className="text-2xl md:text-3xl font-black text-text-main tracking-tight">
            Greetings, {profile.name.split(' ')[0]}
          </h1>
        </div>

        {/* Live Calendar, Clock and Instant Inward Record Trigger */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto self-stretch xl:self-auto justify-between shrink-0">
          <div className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-2xl justify-start shrink-0">
            <div className="flex items-center gap-2.5 text-left">
              <div className="p-1.5 bg-white rounded-xl text-primary-brand shadow-xs">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="font-extrabold text-[#181c20] text-xs leading-tight">{formattedTime}</p>
                <p className="text-[9px] text-text-variant font-bold uppercase tracking-wider">{formattedDate}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 sm:flex-initial">
            <button
              onClick={() => onNavigateToTab('accessories')}
              className="flex-1 sm:flex-initial h-10 px-3.5 bg-slate-100/70 hover:bg-slate-200/50 text-slate-600 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-xs hover:shadow-sm active:scale-95"
            >
              <ShoppingBag className="w-4 h-4 text-amber-600" />
              <span>Accessory Ledger</span>
            </button>

            <button
              onClick={() => setShowLogModal(true)}
              className="flex-1 sm:flex-initial h-10 px-3.5 bg-slate-100/70 hover:bg-slate-200/50 text-slate-600 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-xs hover:shadow-sm active:scale-95"
            >
              <PlusCircle className="w-4 h-4 text-[#1e293b]" />
              <span>Record Arrival</span>
            </button>

            <button
              onClick={() => setShowAddCustomerModal(true)}
              className="flex-1 sm:flex-initial h-10 px-3.5 bg-slate-100/70 hover:bg-slate-200/50 text-slate-600 font-bold rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer inline-flex items-center justify-center gap-1.5 shadow-xs hover:shadow-sm active:scale-95"
            >
              <User className="w-4 h-4 text-teal-600" />
              <span>Add Sale</span>
            </button>
          </div>
        </div>
      </header>

      {/* Safety Alert Banner if stocking falls below threshold */}
      {domesticCyl && domesticCyl.filled < 80 && (
        <section className="animate-fade-in text-left">
          <div className="bg-gradient-to-r from-orange-50 to-[#fff8ea] border-l-4 border-orange-500 p-4.5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xs border border-orange-200">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-orange-100 rounded-xl text-orange-600 animate-pulse">
                <AlertCircle className="w-6 h-6 stroke-[2.5]" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-[#7c4c00] uppercase tracking-wider">{domesticCyl.name || 'Domestic'} Stock Deficit Alert</h4>
                <p className="text-xs text-[#7c4c00] font-medium mt-0.5">
                  {domesticCyl.name || 'Domestic'} reserves ({domesticCyl.filled} units) has slipped below the optimal safety margin ({domesticCyl.filled < 40 ? 'Critical' : 'Sub-optimal'}).
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                onRestock(domesticCyl.id, 120);
                alert(`Restocked 120 units of ${domesticCyl.name || 'Domestic'} cylinders.`);
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white font-extrabold text-[10px] tracking-wider uppercase py-2.5 px-5 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
            >
              Order refilled dispatch
            </button>
          </div>
        </section>
      )}

      {/* Bento Grid Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4" id="dashboard-metric-bento-grid">

        {/* Filled Cylinder Reserves */}
        <div
          onClick={() => onNavigateToTab('inventory')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1 relative overflow-hidden text-left"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-primary-brand/10 text-primary-brand rounded-2xl group-hover:bg-primary-brand/20 transition-colors">
              <Package className="w-5.5 h-5.5" />
            </div>
            <span className="text-[10px] font-extrabold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
              +4.8% Active
            </span>
          </div>
          <div>
            <span className="text-text-variant text-[10px] font-bold tracking-widest uppercase">FILLED CYLINDERS</span>
            <h3 className="text-2xl font-black text-text-main mt-1 select-none leading-none">
              {totalFilled.toLocaleString()} <span className="text-xs font-semibold text-[#717786]">Units</span>
            </h3>
          </div>
        </div>

        {/* Empty Cylinder Reserves */}
        <div
          onClick={() => onNavigateToTab('inventory')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1 text-left"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-slate-100 text-slate-700 rounded-2xl group-hover:bg-slate-200 transition-colors">
              <Activity className="w-5.5 h-5.5" />
            </div>
            <span className="text-[10px] font-bold text-text-variant bg-surface-low px-2 py-0.5 rounded-md">
              Refills Pending
            </span>
          </div>
          <div>
            <span className="text-text-variant text-[10px] font-bold tracking-widest uppercase">EMPTY SHELLS</span>
            <h3 className="text-2xl font-black text-text-main mt-1 select-none leading-none">
              {totalEmpty.toLocaleString()} <span className="text-xs font-semibold text-[#717786]">Units</span>
            </h3>
          </div>
        </div>

        {/* Total Stock */}
        <div
          onClick={() => onNavigateToTab('inventory')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1 text-left animate-fade-in"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-violet-100 text-violet-700 rounded-2xl group-hover:bg-violet-200 transition-colors">
              <Database className="w-5.5 h-5.5" />
            </div>
            <span className="text-[10px] font-bold text-violet-700 bg-violet-50 px-2 py-0.5 rounded-md">
              System Total
            </span>
          </div>
          <div>
            <span className="text-text-variant text-[10px] font-bold tracking-widest uppercase">TOTAL STOCK</span>
            <h3 className="text-2xl font-black text-text-main mt-1 select-none leading-none animate-fade-in">
              {totalStock.toLocaleString()} <span className="text-xs font-semibold text-[#717786]">Units</span>
            </h3>
          </div>
        </div>

        {/* Total Outstanding Dues */}
        <div
          onClick={() => onNavigateToTab('dues')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1 text-left"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-red-50 text-error-brand rounded-2xl group-hover:bg-red-100 transition-colors">
              <AlertCircle className="w-5.5 h-5.5" />
            </div>
            <span className="text-[10px] font-black text-error-brand bg-red-50 px-2 py-0.5 rounded-md">
              Overdue
            </span>
          </div>
          <div>
            <span className="text-text-variant text-[10px] font-bold tracking-widest uppercase">PENDING DEBTS</span>
            <h3 className="text-2xl font-black text-text-main mt-1 select-none leading-none">
              ₹{totalDues.toLocaleString()}
            </h3>
          </div>
        </div>

        {/* Dynamic Today's Revenue Streams */}
        <div
          onClick={() => onNavigateToTab('sales')}
          className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xs hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1 text-left"
        >
          <div className="flex justify-between items-start mb-3">
            <div className="p-2.5 bg-teal-50 text-teal-700 rounded-2xl group-hover:bg-teal-100 transition-colors">
              <TrendingUp className="w-5.5 h-5.5" />
            </div>
            <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md">
              Today
            </span>
          </div>
          <div>
            <span className="text-text-variant text-[10px] font-bold tracking-widest uppercase">TODAY'S SALES</span>
            <h3 className="text-2xl font-black text-text-main mt-1 select-none leading-none font-sans">
              ₹{totalSales.toLocaleString()}
            </h3>
          </div>
        </div>
      </section>

      {/* Primary Analytics Console Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Weekly Revenue Graph */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-xs flex flex-col justify-between text-left">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-base font-black text-text-main flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary-brand" />
                Revenue Channels Analysis
              </h3>
              <p className="text-xs text-text-variant font-medium mt-0.5">Weekly revenue performance trend.</p>
            </div>

            {/* Custom Tab Toggles */}
            <div className="flex bg-surface-low p-1 rounded-xl self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveChartTab('weekly')}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeChartTab === 'weekly'
                    ? 'bg-white text-primary-brand shadow-xs'
                    : 'text-text-variant hover:text-text-main'
                }`}
              >
                7-D Volume
              </button>
              <button
                type="button"
                onClick={() => setActiveChartTab('recent')}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  activeChartTab === 'recent'
                    ? 'bg-white text-primary-brand shadow-xs'
                    : 'text-text-variant hover:text-text-main'
                }`}
              >
                Today's Logs ({transactions.length})
              </button>
            </div>
          </div>

          {activeChartTab === 'weekly' ? (
            <div className="space-y-4">
              {/* Interactive SVG Chart Container */}
              <div className="relative h-[240px] w-full pt-4">
                {hoveredPoint && (
                  <div
                    className="absolute bg-text-main text-white text-xs px-3.5 py-2.5 rounded-2xl pointer-events-none shadow-xl z-20 transition-all duration-150 border border-white/10"
                    style={{
                      left: `${hoveredPoint.x + 10}px`,
                      top: `${hoveredPoint.y - 45}px`,
                    }}
                  >
                    <p className="font-extrabold text-[10px] text-white/60 uppercase">{hoveredPoint.day} revenue</p>
                    <p className="text-teal-400 font-extrabold text-sm mt-0.5">₹{hoveredPoint.sales.toLocaleString()}</p>
                  </div>
                )}

                <svg className="w-full h-full" viewBox="0 0 520 240" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  {[30, 70, 110, 150, 190].map((v, i) => (
                    <line
                      key={i}
                      x1="45"
                      y1={v}
                      x2="500"
                      y2={v}
                      stroke="#f1f4f9"
                      strokeWidth="1.5"
                    />
                  ))}

                  {/* Gradient Area beneath curves */}
                  <path
                    d={areaPath}
                    fill="url(#trend-gradient)"
                    opacity="0.10"
                    className="transition-all duration-150"
                  />

                  {/* Glowing core curve */}
                  <path
                    d={curvePath}
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    className="transition-all duration-350"
                  />

                  <defs>
                    <linearGradient id="trend-gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0d9488" />
                      <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Data Point interactors */}
                  {chartData.map((pt, i) => (
                    <g key={i} className="cursor-pointer">
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredPoint?.day === pt.day ? '7' : '4.5'}
                        fill={hoveredPoint?.day === pt.day ? '#ffffff' : '#0d9488'}
                        stroke={hoveredPoint?.day === pt.day ? '#0d9488' : '#ffffff'}
                        strokeWidth="3"
                        onMouseEnter={() => setHoveredPoint(pt)}
                        onMouseLeave={() => setHoveredPoint(null)}
                        className="transition-all duration-150"
                      />
                      <text
                        x={pt.x}
                        y="235"
                        textAnchor="middle"
                        fill="#717786"
                        className="text-[10px] font-bold font-sans"
                      >
                        {pt.day}
                      </text>
                    </g>
                  ))}

                  {/* Y Axis annotations */}
                  {[30, 70, 110, 150, 190].map((v) => {
                    const labelSalesVal = chartMinLimit + ((190 - v) / 160) * (chartMaxLimit - chartMinLimit);
                    return (
                      <text key={v} x="12" y={v + 4} fill="#bac0ce" className="text-[9px] font-black font-sans">
                        ₹{(labelSalesVal / 1000).toFixed(0)}k
                      </text>
                    );
                  })}
                </svg>
              </div>
              <div className="flex items-center justify-between p-3 bg-surface-low rounded-2xl text-xs">
                <span className="text-[#717786] font-semibold">Weekly Peak Revenue:</span>
                <span className="font-extrabold text-teal-600">₹{peakDayObj.sales.toLocaleString()} ({peakDayFullName})</span>
              </div>
            </div>
          ) : (
            <div className="py-4 space-y-3.5">
              {transactions.length === 0 ? (
                <div className="text-center py-16 border border-dashed border-[#c1c6d7] rounded-3xl p-6">
                  <FileText className="w-8 h-8 text-[#717786] mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-extrabold text-text-main">No session transactions logged</p>
                  <p className="text-[10px] text-text-variant font-medium mt-1">When sales are created, live logs will map immediately.</p>
                  <button
                    onClick={() => onNavigateToTab('sales')}
                    className="mt-4 px-4 py-2 bg-primary-brand text-white text-[10px] font-bold uppercase tracking-wider rounded-xl hover:bg-primary-container inline-block"
                  >
                    Go to Sales
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-1">
                  {transactions.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="flex justify-between items-center p-3.5 bg-white rounded-2xl hover:bg-slate-50/50 transition-all">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-primary-brand/5 text-primary-brand flex items-center justify-center font-bold text-xs shrink-0 font-sans">
                          {tx.quantity}x
                        </div>
                        <div>
                          <p className="font-extrabold text-xs text-text-main">{tx.customerName}</p>
                          <p className="text-[10px] text-text-variant font-medium">Type: {tx.type} • ID: {tx.id.substring(0, 8)}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-black text-xs text-primary-brand">₹{tx.amount.toLocaleString()}</p>
                        <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          tx.paymentMethod === 'Cash' ? 'bg-teal-50 text-teal-700' :
                          tx.paymentMethod === 'UPI' ? 'bg-blue-50 text-blue-600' :
                          'bg-orange-50 text-orange-700'
                        }`}>
                          {tx.paymentMethod}
                        </span>
                      </div>
                    </div>
                  ))}
                  {transactions.length > 5 && (
                    <button
                      onClick={() => onNavigateToTab('sales')}
                      className="w-full text-center py-2 text-xs font-bold text-primary-brand hover:underline"
                    >
                      View all {transactions.length} sales logs
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right column: Distribution & Stock Quick Adjust */}
        <div className="bg-white p-6 rounded-3xl shadow-xs flex flex-col justify-between text-left">
          
          <div>
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-[#ebeef3]">
              <div>
                <h3 className="text-base font-black text-text-main">Asset Utilization</h3>
                <p className="text-xs text-[#717786] font-semibold mt-0.5">Physical distribution breakdown.</p>
              </div>
              <span className="text-[10px] bg-secondary-container/15 text-secondary-brand border border-secondary-container/30 px-2 py-1 rounded-full font-bold uppercase tracking-wider">
                Reserves active
              </span>
            </div>

            {/* Linear fuel gauge style progress indicators */}
            <div className="space-y-6">
              {cylinders.map((cyl) => {
                const cylFilledRatio = cyl.filled + cyl.empty > 0 ? Math.round((cyl.filled / (cyl.filled + cyl.empty)) * 100) : 0;
                return (
                  <div key={cyl.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          cyl.status === 'LOW STOCK' ? 'bg-orange-500 animate-pulse' :
                          cyl.status === 'STABLE' ? 'bg-teal-500' : 'bg-primary-brand'
                        }`} />
                        <span className="font-extrabold text-text-main">{cyl.name}</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-[#717786]">
                        {cyl.filled} / {cyl.filled + cyl.empty} Filled
                      </span>
                    </div>

                    <div className="overflow-hidden h-3 bg-surface-low rounded-full border border-[#ebeef3] relative">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          cylFilledRatio < 40 ? 'bg-orange-500' :
                          cylFilledRatio < 65 ? 'bg-secondary-brand' : 'bg-primary-brand'
                        }`} 
                        style={{ width: `${cylFilledRatio}%` }} 
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-6 mt-6 border-t border-[#ebeef3]">
            <button
              onClick={() => {
                setLogSuccess(false);
                setShowLogModal(true);
              }}
              className="w-full flex items-center justify-center gap-2 bg-primary-brand text-white font-extrabold hover:bg-primary-container text-xs uppercase tracking-wider py-3.5 rounded-2xl transition-all cursor-pointer shadow-xs active:scale-[0.98]"
            >
              <PlusCircle className="w-4.5 h-4.5" />
              Inward Stock Arrival
            </button>
            <p className="text-[10px] text-text-variant/70 text-center font-semibold">
              Logs refills arriving from bottling plant depots
            </p>
          </div>

        </div>

      </div>


      {/* expand fleet details modal */}
      {showGPSModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in text-left">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl p-6 border border-[#c1c6d7]/30 animate-fade-in space-y-4">
            
            <div className="flex justify-between items-start border-b border-[#ebeef3] pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-primary-brand/10 text-primary-brand rounded-2xl">
                  <MapPin className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-black text-base text-text-main">GPS Fleet Tracking Center</h3>
                  <p className="text-text-variant text-xs font-semibold">Active satellite coord sync • Samiksha Logistics</p>
                </div>
              </div>
              <button
                onClick={() => setShowGPSModal(false)}
                className="p-1 px-2 hover:bg-surface-low rounded-lg text-text-variant text-sm font-black cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-white p-4 rounded-2xl border-2 border-primary-brand/30 text-xs leading-relaxed text-primary-brand space-y-2">
              <p className="font-bold">🛰️ All 3 GPS signals are synchronized at 100% telemetry strength.</p>
              <ul className="space-y-1 font-semibold list-disc pl-4 mt-1">
                <li><strong>TRK-09 (Sohan Singh)</strong>: Sector 4 Logistics terminal (Velocity: 42 km/h)</li>
                <li><strong>TRK-03 (Vikram Singh)</strong>: Apex Commercial Complex (Stationary - Offloading)</li>
                <li><strong>TRK-07 (Amit Verma)</strong>: Industrial Zone Highway Route 12 (Velocity: 55 km/h)</li>
              </ul>
            </div>

            {/* Beautiful schematic map design mock */}
            <div className="bg-[#eef2f7] border border-[#d0d7e1] h-36 rounded-2xl flex items-center justify-center relative overflow-hidden">
              {/* Fake aesthetic coordinate dots */}
              <div className="absolute top-1/4 left-1/3 w-3 h-3 bg-red-600 rounded-full animate-ping pointer-events-none" />
              <div className="absolute top-1/4 left-1/3 w-1.5 h-1.5 bg-red-600 rounded-full pointer-events-none" />
              
              <div className="absolute bottom-1/3 right-1/4 w-3 h-3 bg-teal-500 rounded-full animate-ping pointer-events-none" />
              <div className="absolute bottom-1/3 right-1/4 w-1.5 h-1.5 bg-teal-500 rounded-full pointer-events-none" />

              <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-primary-brand rounded-full animate-ping pointer-events-none" />
              <div className="absolute top-1/2 left-1/2 w-1.5 h-1.5 bg-primary-brand rounded-full pointer-events-none" />

              <div className="border border-dashed border-[#bac0ce] absolute inset-4 rounded-xl opacity-40 pointer-events-none" />
              
              <p className="text-xs font-black text-text-variant uppercase tracking-widest z-10 flex items-center gap-1.5 bg-white/70 backdrop-blur-xs px-3.5 py-1.5 rounded-full shadow-xs">
                <Zap className="w-3.5 h-3.5 text-orange-500" />
                Live Dispatch Map Area Loading...
              </p>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => alert('Dispatched global location refresh signal to delivery personnel.')}
                className="px-4 py-2 text-xs font-bold text-primary-brand hover:underline cursor-pointer"
              >
                Pings Drivers Again
              </button>
              <button
                type="button"
                onClick={() => setShowGPSModal(false)}
                className="px-5 py-2.5 bg-primary-brand hover:bg-primary-container text-white font-extrabold rounded-xl text-xs uppercase tracking-wider cursor-pointer shadow-xs"
              >
                Close Tracking Dashboard
              </button>
            </div>

          </div>
        </div>
      )}


      {/* Inward Stock Arrival Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-[#c1c6d7]/30 transform scale-100 transition-all text-left">
            
            <div className="bg-gradient-to-r from-primary-brand to-primary-container text-white p-5 flex justify-between items-center">
              <h3 className="font-extrabold text-base md:text-lg flex items-center gap-2">
                <Package className="w-5.5 h-5.5 text-white" /> Log Inward Stock Arrival
              </h3>
              <button
                onClick={() => setShowLogModal(false)}
                className="text-white/80 hover:text-white font-black text-lg select-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleLogSubmit} className="p-6 space-y-4">
              {logSuccess ? (
                <div className="text-center py-8 space-y-3">
                  <div className="p-4 bg-emerald-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto border border-emerald-150">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 animate-bounce" />
                  </div>
                  <p className="font-black text-lg text-text-main">Stock Verified &amp; Added!</p>
                  <p className="text-xs text-text-variant font-medium">Cylinder active reserves successfully synced in memory.</p>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Cylinder Asset Type</label>
                    <select
                      value={logType}
                      onChange={(e) => setLogType(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-primary-brand/30 focus:border-primary-brand outline-none text-sm bg-white cursor-pointer font-semibold"
                    >
                      {cylinders.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.filled} Filled Stock)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Inward Delivery Quantity</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="1000"
                      value={logQty}
                      onChange={(e) => setLogQty(parseInt(e.target.value) || 0)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-primary-brand/30 focus:border-primary-brand outline-none text-sm font-semibold"
                    />
                  </div>

                  <div className="p-3.5 bg-primary-brand/5 border border-primary-brand/10 rounded-2xl space-y-1.5">
                    <p className="text-[10px] font-black text-primary-brand uppercase tracking-wider">Log reconciliation logic</p>
                    <p className="text-xs text-text-variant/90 leading-relaxed font-semibold">
                      This reconciliated arrival increases the <strong>{logType} FILLED reserve</strong> by <strong>{logQty}</strong> and converts empty shells into loaded stocks instantly.
                    </p>
                  </div>

                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowLogModal(false)}
                      className="flex-1 py-3 border border-text-variant/20 hover:bg-surface-low text-text-main font-bold rounded-xl transition-all text-xs cursor-pointer tracking-wider uppercase text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-primary-brand hover:bg-primary-container text-white font-extrabold rounded-xl shadow-xs transition-all text-xs cursor-pointer tracking-wider uppercase text-center"
                    >
                      Confirm Entry
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Record Cylinder Sale / Add Customer Modal */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-400/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-[#c1c6d7]/30 transform scale-100 transition-all text-left">
            
            <div className="bg-gradient-to-r from-teal-600 to-teal-800 text-white p-5 flex justify-between items-center">
              <h3 className="font-extrabold text-base md:text-lg flex items-center gap-2">
                <User className="w-5.5 h-5.5 text-white" /> Record Customer Sale
              </h3>
              <button
                onClick={() => setShowAddCustomerModal(false)}
                className="text-white/80 hover:text-white font-black text-lg select-none cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCustomerSubmit} className="p-6 space-y-4">
              {addCustomerSuccess ? (
                <div className="text-center py-8 space-y-3">
                  <div className="p-4 bg-emerald-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto border border-emerald-150">
                    <CheckCircle2 className="w-12 h-12 text-emerald-500 animate-bounce" />
                  </div>
                  <p className="font-black text-lg text-text-main">Sale Registered Successfully!</p>
                  <p className="text-xs text-text-variant font-medium">Customer outward record logged and stock reserve deducted.</p>
                </div>
              ) : (
                <>
                  {/* Customer name */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Customer Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-primary-brand/30 focus:border-primary-brand outline-none text-sm font-semibold"
                    />
                  </div>

                  {/* Cylinder model */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Cylinder Model</label>
                    <select
                      value={selectedType}
                      onChange={(e) => setSelectedType(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-primary-brand/30 focus:border-primary-brand outline-none text-sm bg-white cursor-pointer font-semibold"
                    >
                      {cylinders.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (Price: ₹{c.price})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quantity and current availability indicator */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs font-bold text-[#717786] uppercase tracking-wider">
                      <label>Quantity (pcs)</label>
                      <span className="text-[10px] text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md normal-case">
                        Available: {cylinders.find(c => c.id === selectedType)?.filled || 0} units
                      </span>
                    </div>
                    <input
                      type="number"
                      required
                      min="1"
                      value={qty}
                      onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-primary-brand/30 focus:border-primary-brand outline-none text-sm font-semibold"
                    />
                  </div>

                  {/* Payment method selection */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold tracking-wider text-[#717786] uppercase">Payment Status</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#c1c6d7] focus:ring-2 focus:ring-primary-brand/30 focus:border-primary-brand outline-none text-sm bg-white cursor-pointer font-semibold"
                    >
                      <option value="Cash">Cash Handover</option>
                      <option value="UPI">UPI / Digital Gateway</option>
                      <option value="Pending">Pending / Credit Booking</option>
                    </select>
                  </div>

                  {/* Amount calculations */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Calculated Total</p>
                      <p className="text-lg font-black text-slate-800">₹{amount.toLocaleString()}</p>
                    </div>
                    <span className="text-[9px] font-bold text-slate-500 bg-slate-200/60 px-2 py-1 rounded-md uppercase">
                      Auto Pricing
                    </span>
                  </div>

                  {/* Cancel / Confirm actions */}
                  <div className="pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAddCustomerModal(false)}
                      className="flex-1 py-3 border border-text-variant/20 hover:bg-slate-100 text-text-main font-bold rounded-xl transition-all text-xs cursor-pointer tracking-wider uppercase text-center"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-primary-brand hover:bg-primary-container text-white font-extrabold rounded-xl shadow-xs transition-all text-xs cursor-pointer tracking-wider uppercase text-center border-b-2 border-teal-800"
                    >
                      Process Sale
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}


    </div>
  );
}
