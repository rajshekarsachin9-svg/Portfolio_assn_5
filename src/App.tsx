import { useEffect, useMemo, useState } from 'react';
import { Download, Menu, Plus, RotateCcw, X } from 'lucide-react';
import { AnalyticsView } from './components/AnalyticsView';
import { BudgetsView } from './components/BudgetsView';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { LedgerView } from './components/LedgerView';
import { Sidebar } from './components/Sidebar';
import { SummaryMetrics } from './components/SummaryMetrics';
import { TransactionModal } from './components/TransactionModal';
import { TransactionInput, useLedgerStore } from './hooks/useLedgerStore';
import {
  ActiveView,
  ExpenseCategory,
  Transaction,
  TransactionType,
} from './types/expense';
import {
  exportTransactionsToCsv,
  formatMonthLabel,
  getMonthKey,
} from './utils/formatters';

type PendingDeleteAction =
  | { kind: 'single'; transaction: Transaction }
  | { kind: 'bulk'; ids: string[] }
  | { kind: 'clear-all' }
  | null;

const VIEW_TITLES: Record<ActiveView, string> = {
  ledger: 'Expense Ledger',
  analytics: 'Spending Analytics',
  budgets: 'Category Budgets',
};

export default function App() {
  const {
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
  } = useLedgerStore();

  const [activeView, setActiveView] = useState<ActiveView>('ledger');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Filters
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ExpenseCategory>('all');

  // Modals & Toast
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDeleteAction>(null);
  const [undoPayload, setUndoPayload] = useState<{
    items: Transaction[];
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!undoPayload) return;
    const timer = window.setTimeout(() => {
      setUndoPayload(null);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [undoPayload]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((tx) => set.add(getMonthKey(tx.date)));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Reset month filter if the selected month no longer exists in entries
  const effectiveMonth =
    selectedMonth !== 'all' && !availableMonths.includes(selectedMonth)
      ? 'all'
      : selectedMonth;

  const periodTransactions = useMemo(() => {
    if (effectiveMonth === 'all') return transactions;
    return transactions.filter((tx) => getMonthKey(tx.date) === effectiveMonth);
  }, [transactions, effectiveMonth]);

  const filteredLedgerTransactions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return periodTransactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (query) {
        const matches =
          tx.title.toLowerCase().includes(query) ||
          tx.category.toLowerCase().includes(query) ||
          tx.paymentMethod.toLowerCase().includes(query) ||
          tx.notes.toLowerCase().includes(query);
        if (!matches) return false;
      }
      return true;
    });
  }, [periodTransactions, typeFilter, categoryFilter, searchQuery]);

  const summary = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    periodTransactions.forEach((tx) => {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
        incomeCount += 1;
      } else {
        totalExpenses += tx.amount;
        expenseCount += 1;
      }
    });

    const totalMonthlyBudget = Object.values(budgets).reduce(
      (sum, val) => sum + val,
      0
    );

    return {
      totalIncome,
      totalExpenses,
      netBalance: totalIncome - totalExpenses,
      totalMonthlyBudget,
      incomeCount,
      expenseCount,
    };
  }, [periodTransactions, budgets]);

  const periodLabel =
    effectiveMonth === 'all' ? 'All Recorded Months' : formatMonthLabel(effectiveMonth);

  const hasActiveLedgerFilters =
    searchQuery.trim() !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'all' ||
    effectiveMonth !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
    setSelectedMonth('all');
  };

  const handleOpenCreateModal = () => {
    setEditingTransaction(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setIsFormModalOpen(true);
  };

  const handleSaveTransaction = (input: TransactionInput, editingId?: string) => {
    if (editingId) {
      updateTransaction(editingId, input);
    } else {
      addTransaction(input);
    }
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === 'single') {
      const removed = deleteTransaction(pendingDelete.transaction.id);
      if (removed) {
        setUndoPayload({
          items: [removed],
          message: `Deleted "${removed.title}".`,
        });
      }
    } else if (pendingDelete.kind === 'bulk') {
      const removed = bulkDeleteTransactions(pendingDelete.ids);
      if (removed.length > 0) {
        setUndoPayload({
          items: removed,
          message: `Deleted ${removed.length} selected ${
            removed.length === 1 ? 'entry' : 'entries'
          }.`,
        });
      }
    } else if (pendingDelete.kind === 'clear-all') {
      const snapshot = [...transactions];
      clearAllTransactions();
      if (snapshot.length > 0) {
        setUndoPayload({
          items: snapshot,
          message: `Cleared ${snapshot.length} entries from the ledger.`,
        });
      }
    }
    setPendingDelete(null);
  };

  const deleteModalCopy = useMemo(() => {
    if (!pendingDelete) {
      return { title: '', description: '', confirmLabel: '' };
    }
    if (pendingDelete.kind === 'single') {
      return {
        title: 'Delete Entry',
        description: `Remove "${pendingDelete.transaction.title}" from your ledger? You can undo this action immediately after deleting.`,
        confirmLabel: 'Delete Entry',
      };
    }
    if (pendingDelete.kind === 'bulk') {
      return {
        title: 'Delete Selected Entries',
        description: `Remove ${pendingDelete.ids.length} selected ${
          pendingDelete.ids.length === 1 ? 'entry' : 'entries'
        } from your ledger?`,
        confirmLabel: `Delete ${pendingDelete.ids.length} ${
          pendingDelete.ids.length === 1 ? 'Entry' : 'Entries'
        }`,
      };
    }
    return {
      title: 'Clear All Entries',
      description:
        'Remove every transaction currently stored in your ledger? Budget targets will remain intact.',
      confirmLabel: 'Clear All',
    };
  }, [pendingDelete]);

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        totalEntries={transactions.length}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onResetSampleData={() => {
          resetSampleData();
          setUndoPayload(null);
        }}
        onRequestClearAll={() => setPendingDelete({ kind: 'clear-all' })}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb on left, max 2 primary actions on right */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline whitespace-nowrap">
                Workspace
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">
                {VIEW_TITLES[activeView]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => exportTransactionsToCsv(filteredLedgerTransactions)}
              disabled={filteredLedgerTransactions.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              type="button"
              onClick={handleOpenCreateModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Entry</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto space-y-6">
          {/* View Heading & Period Selector */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 text-balance">
                {VIEW_TITLES[activeView]}
              </h1>
              <p className="text-sm text-slate-500 mt-1">
                Create, edit, filter, and organize personal expenses and income in one ledger.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="period-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
                Period
              </label>
              <select
                id="period-select"
                value={effectiveMonth}
                onChange={(event) => setSelectedMonth(event.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:border-teal-700"
              >
                <option value="all">All Recorded Months</option>
                {availableMonths.map((monthKey) => (
                  <option key={monthKey} value={monthKey}>
                    {formatMonthLabel(monthKey)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4-column Summary KPI strip */}
          <SummaryMetrics
            totalIncome={summary.totalIncome}
            totalExpenses={summary.totalExpenses}
            netBalance={summary.netBalance}
            totalMonthlyBudget={summary.totalMonthlyBudget}
            expenseCount={summary.expenseCount}
            incomeCount={summary.incomeCount}
            periodLabel={periodLabel}
          />

          {/* Main View Content */}
          {activeView === 'ledger' && (
            <LedgerView
              transactions={filteredLedgerTransactions}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              typeFilter={typeFilter}
              onTypeFilterChange={setTypeFilter}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              onResetFilters={handleResetFilters}
              hasActiveFilters={hasActiveLedgerFilters}
              onAddNew={handleOpenCreateModal}
              onEdit={handleOpenEditModal}
              onRequestDelete={(transaction) =>
                setPendingDelete({ kind: 'single', transaction })
              }
              onRequestBulkDelete={(ids) =>
                setPendingDelete({ kind: 'bulk', ids })
              }
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView
              transactions={periodTransactions}
              onAddNew={handleOpenCreateModal}
            />
          )}

          {activeView === 'budgets' && (
            <BudgetsView
              transactions={periodTransactions}
              budgets={budgets}
              onUpdateBudget={updateBudget}
              periodLabel={periodLabel}
            />
          )}
        </main>
      </div>

      {/* Create / Edit Entry Modal */}
      <TransactionModal
        isOpen={isFormModalOpen}
        editingTransaction={editingTransaction}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingTransaction(null);
        }}
        onSave={handleSaveTransaction}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={pendingDelete !== null}
        title={deleteModalCopy.title}
        description={deleteModalCopy.description}
        confirmLabel={deleteModalCopy.confirmLabel}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {/* Undo Toast */}
      {undoPayload && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 bg-slate-900 text-white text-sm rounded-lg shadow-lg border border-slate-800"
        >
          <span>{undoPayload.message}</span>
          <button
            type="button"
            onClick={() => {
              restoreTransactions(undoPayload.items);
              setUndoPayload(null);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-teal-200 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setUndoPayload(null)}
            aria-label="Dismiss notification"
            className="p-1 text-slate-400 hover:text-white rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
