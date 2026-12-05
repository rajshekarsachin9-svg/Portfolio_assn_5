export type TransactionType = 'expense' | 'income';

export type ExpenseCategory =
  | 'Housing & Utilities'
  | 'Food & Dining'
  | 'Transport'
  | 'Software & Tools'
  | 'Shopping'
  | 'Health'
  | 'Entertainment'
  | 'Income';

export type PaymentMethod = 'Card' | 'Bank Transfer' | 'Cash' | 'UPI / Wallet';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  notes: string;
  createdAt: string;
}

export type CategoryBudgets = Record<Exclude<ExpenseCategory, 'Income'>, number>;

export type ActiveView = 'ledger' | 'analytics' | 'budgets';

export type SortField = 'date' | 'amount' | 'title';
export type SortDirection = 'asc' | 'desc';
