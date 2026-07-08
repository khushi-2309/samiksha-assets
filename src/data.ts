import { CylinderAsset, Transaction, StaffMember, ExportedReport, PendingDue } from './types';

export const INITIAL_CYLINDERS: CylinderAsset[] = [
  {
    id: '1',
    name: '5 KG Commercial',
    description: 'Compact commercial cylinder for catering & fast retail.',
    filled: 0,
    empty: 0,
    capacity: 0,
    status: 'LOW STOCK',
    price: 550,
    category: 'Commercial'
  },
  {
    id: '3',
    name: '5 KG Commercial (Alt)',
    description: 'Alternative lightweight commercial tank.',
    filled: 0,
    empty: 0,
    capacity: 0,
    status: 'LOW STOCK',
    price: 600,
    category: 'Commercial'
  },
  {
    id: '4',
    name: '14 KG Domestic refiiled',
    description: 'Standard refilled domestic lpg fuel cylinder.',
    filled: 0,
    empty: 0,
    capacity: 0,
    status: 'LOW STOCK',
    price: 950,
    category: 'Domestic'
  },
  {
    id: '5',
    name: '14 KG Domestic (SV)',
    description: 'Domestic single-valve cylinder class.',
    filled: 0,
    empty: 0,
    capacity: 0,
    status: 'LOW STOCK',
    price: 980,
    category: 'Domestic'
  },
  {
    id: '6',
    name: '19 KG Commercial',
    description: 'Premium high-capacity commercial segment tank.',
    filled: 0,
    empty: 0,
    capacity: 0,
    status: 'LOW STOCK',
    price: 1900,
    category: 'Commercial'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_STAFF: StaffMember[] = [];

export const INITIAL_DUES: PendingDue[] = [];

export const INITIAL_REPORTS: ExportedReport[] = [];
