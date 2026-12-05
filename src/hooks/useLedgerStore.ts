import { useCallback, useEffect, useState } from 'react';
import { createSeedTransactions, DEFAULT_BUDGETS } from '../data/seedExpenses';
import { CategoryBudgets, ExpenseCategory, Transaction } from '../types/expense';

const TRANSACTIONS_STORAGE_KEY = 'clearledger_transactions_v1';
const BUDGETS_STORAGE_KEY = 'clearledger_budgets_v1';

function loadInitialTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to seed data if storage is unavailable or corrupted
  }
  return createSeedTransactions();
}

function loadInitialBudgets(): CategoryBudgets {
  try {
    const raw = localStorage.getItem(BUDGETS_STORAGE_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_BUDGETS, ...parsed };
      }
    }
  } catch {
    // Fall back to defaults
  }
  return { ...DEFAULT_BUDGETS };
}

export type TransactionInput = Omit<Transaction, 'id' | 'createdAt'>;

export function useLedgerStore() {
  const [transactions, setTransactions] = useState<Transaction[]>(loadInitialTransactions);
  const [budgets, setBudgets] = useState<CategoryBudgets>(loadInitialBudgets);

  useEffect(() => {
    try {
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(BUDGETS_STORAGE_KEY, JSON.stringify(budgets));
    } catch {
      // Ignore storage quota errors
    }
  }, [budgets]);

  const addTransaction = useCallback((input: TransactionInput): Transaction => {
    const newTx: Transaction = {
      ...input,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  }, []);

  const updateTransaction = useCallback((id: string, input: TransactionInput) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...input } : tx))
    );
  }, []);

  const deleteTransaction = useCallback((id: string): Transaction | undefined => {
    let removed: Transaction | undefined;
    setTransactions((prev) => {
      removed = prev.find((tx) => tx.id === id);
      return prev.filter((tx) => tx.id !== id);
    });
    return removed;
  }, []);

  const bulkDeleteTransactions = useCallback((ids: string[]): Transaction[] => {
    const idSet = new Set(ids);
    let removed: Transaction[] = [];
    setTransactions((prev) => {
      removed = prev.filter((tx) => idSet.has(tx.id));
      return prev.filter((tx) => !idSet.has(tx.id));
    });
    return removed;
  }, []);

  const restoreTransactions = useCallback((items: Transaction[]) => {
    if (items.length === 0) return;
    setTransactions((prev) => {
      const existingIds = new Set(prev.map((t) => t.id));
      const toRestore = items.filter((item) => !existingIds.has(item.id));
      return [...toRestore, ...prev];
    });
  }, []);

  const updateBudget = useCallback(
    (category: Exclude<ExpenseCategory, 'Income'>, limit: number) => {
      setBudgets((prev) => ({
        ...prev,
        [category]: Math.max(0, limit),
      }));
    },
    []
  );

  const resetSampleData = useCallback(() => {
    setTransactions(createSeedTransactions());
    setBudgets({ ...DEFAULT_BUDGETS });
  }, []);

  const clearAllTransactions = useCallback(() => {
    setTransactions([]);
  }, []);

  return {
    transactions,
    budgets,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    bulkDeleteTransactions,
    restoreTransactions,
    updateBudget,
    resetSampleData,
    clearAllTransactions,
  };
}
