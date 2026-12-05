import { CategoryBudgets, ExpenseCategory, PaymentMethod, Transaction } from '../types/expense';

export const EXPENSE_CATEGORIES: Exclude<ExpenseCategory, 'Income'>[] = [
  'Housing & Utilities',
  'Food & Dining',
  'Transport',
  'Software & Tools',
  'Shopping',
  'Health',
  'Entertainment',
];

export const ALL_CATEGORIES: ExpenseCategory[] = [
  ...EXPENSE_CATEGORIES,
  'Income',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Card',
  'Bank Transfer',
  'UPI / Wallet',
  'Cash',
];

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  'Housing & Utilities': '#0f766e',
  'Food & Dining': '#0284c7',
  'Transport': '#4f46e5',
  'Software & Tools': '#0d9488',
  'Shopping': '#d97706',
  'Health': '#16a34a',
  'Entertainment': '#64748b',
  'Income': '#15803d',
};

export const DEFAULT_BUDGETS: CategoryBudgets = {
  'Housing & Utilities': 1400,
  'Food & Dining': 550,
  'Transport': 220,
  'Software & Tools': 140,
  'Shopping': 300,
  'Health': 180,
  'Entertainment': 160,
};

function daysAgoIso(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSeedTransactions(): Transaction[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'tx-seed-1',
      title: 'Monthly Salary Deposit',
      amount: 4650.0,
      type: 'income',
      category: 'Income',
      date: daysAgoIso(3),
      paymentMethod: 'Bank Transfer',
      notes: 'Primary payroll deposit',
      createdAt: now,
    },
    {
      id: 'tx-seed-2',
      title: 'Apartment Lease & Water',
      amount: 1280.0,
      type: 'expense',
      category: 'Housing & Utilities',
      date: daysAgoIso(2),
      paymentMethod: 'Bank Transfer',
      notes: 'Monthly rent including municipal water charge',
      createdAt: now,
    },
    {
      id: 'tx-seed-3',
      title: 'Trader Joe’s Weekly Groceries',
      amount: 94.65,
      type: 'expense',
      category: 'Food & Dining',
      date: daysAgoIso(1),
      paymentMethod: 'Card',
      notes: 'Produce, pantry staples, and coffee beans',
      createdAt: now,
    },
    {
      id: 'tx-seed-4',
      title: 'City Metro & Commuter Pass',
      amount: 76.0,
      type: 'expense',
      category: 'Transport',
      date: daysAgoIso(4),
      paymentMethod: 'Card',
      notes: 'Monthly regional rail reload',
      createdAt: now,
    },
    {
      id: 'tx-seed-5',
      title: 'Cloud Storage & Workspace Plan',
      amount: 24.0,
      type: 'expense',
      category: 'Software & Tools',
      date: daysAgoIso(5),
      paymentMethod: 'Card',
      notes: 'Recurring productivity subscription',
      createdAt: now,
    },
    {
      id: 'tx-seed-6',
      title: 'Blue Bottle Coffee & Lunch',
      amount: 28.4,
      type: 'expense',
      category: 'Food & Dining',
      date: daysAgoIso(0),
      paymentMethod: 'UPI / Wallet',
      notes: 'Midday study session cafe tab',
      createdAt: now,
    },
    {
      id: 'tx-seed-7',
      title: 'Pharmacy & Dental Checkup Copay',
      amount: 65.0,
      type: 'expense',
      category: 'Health',
      date: daysAgoIso(6),
      paymentMethod: 'Card',
      notes: 'Routine checkup and vitamins',
      createdAt: now,
    },
    {
      id: 'tx-seed-8',
      title: 'Mechanical Keyboard Desk Mat',
      amount: 42.5,
      type: 'expense',
      category: 'Shopping',
      date: daysAgoIso(7),
      paymentMethod: 'Card',
      notes: 'Workspace desk setup upgrade',
      createdAt: now,
    },
    {
      id: 'tx-seed-9',
      title: 'Independent Cinema Tickets',
      amount: 34.0,
      type: 'expense',
      category: 'Entertainment',
      date: daysAgoIso(8),
      paymentMethod: 'Cash',
      notes: 'Weekend evening screening for two',
      createdAt: now,
    },
    {
      id: 'tx-seed-10',
      title: 'Freelance UI Consultation',
      amount: 420.0,
      type: 'income',
      category: 'Income',
      date: daysAgoIso(9),
      paymentMethod: 'Bank Transfer',
      notes: 'Design review invoice #104',
      createdAt: now,
    },
    {
      id: 'tx-seed-11',
      title: 'Electric & Fiber Internet Bill',
      amount: 112.8,
      type: 'expense',
      category: 'Housing & Utilities',
      date: daysAgoIso(11),
      paymentMethod: 'Bank Transfer',
      notes: 'Autopay monthly utility cycle',
      createdAt: now,
    },
    {
      id: 'tx-seed-12',
      title: 'Fresh Market Dinner Ingredients',
      amount: 58.2,
      type: 'expense',
      category: 'Food & Dining',
      date: daysAgoIso(12),
      paymentMethod: 'Card',
      notes: 'Seafood and fresh herbs',
      createdAt: now,
    },
  ];
}
