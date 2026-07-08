export type CylinderType = string;

export interface CylinderAsset {
  id: CylinderType;
  name: string;
  description: string;
  filled: number;
  empty: number;
  capacity: number; // e.g. total volume threshold or current filled percentage
  status: 'ACTIVE' | 'LOW STOCK' | 'STABLE';
  price: number;
  category: 'Domestic' | 'Commercial' | 'Industrial' | 'Specialized';
}

export interface Transaction {
  id: string;
  customerName: string;
  customerId: string;
  type: CylinderType;
  quantity: number;
  amount: number;
  paymentMethod: 'Cash' | 'UPI' | 'Pending';
  date: string;
  itemCategory?: 'cylinder' | 'accessory' | 'defective';
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Operator' | 'Support';
  status: 'Online' | 'Offline' | 'Inactive';
  lastActive: string;
  avatar?: string;
}

export interface ExportedReport {
  id: string;
  name: string;
  type: 'daily' | 'stock' | 'payment';
  format: 'PDF' | 'Excel';
  timestamp: string;
  size: string;
}

export interface PendingDue {
  id: string;
  customerName: string;
  customerId: string;
  lastTransaction: string;
  lastTransactionType: string;
  status: 'Overdue' | 'Pending';
  dueAmount: number;
  avatar: string;
}

export interface ProfileState {
  name: string;
  email: string;
  phone: string;
  companyName: string;
}

export interface AccessoryItem {
  id: string;
  name: string;
  qtyOffline: number;
  qtyOnline: number;
  rate: number;
  amount?: number;
  section?: 'A-B' | 'C';
  customerNames?: string[];
}

export interface DailyExpenseItem {
  id: string;
  name: string;
  amount: number;
  date: string;
}

