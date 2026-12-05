import { useMemo, useState } from 'react';
import { ArrowDownUp, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { ALL_CATEGORIES } from '../data/seedExpenses';
import {
  ExpenseCategory,
  SortDirection,
  SortField,
  Transaction,
  TransactionType,
} from '../types/expense';
import { formatCurrency, formatDateShort } from '../utils/formatters';

interface LedgerViewProps {
  transactions: Transaction[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  typeFilter: 'all' | TransactionType;
  onTypeFilterChange: (value: 'all' | TransactionType) => void;
  categoryFilter: 'all' | ExpenseCategory;
  onCategoryFilterChange: (value: 'all' | ExpenseCategory) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
  onAddNew: () => void;
  onEdit: (transaction: Transaction) => void;
  onRequestDelete: (transaction: Transaction) => void;
  onRequestBulkDelete: (ids: string[]) => void;
}

export function LedgerView({
  transactions,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  onResetFilters,
  hasActiveFilters,
  onAddNew,
  onEdit,
  onRequestDelete,
  onRequestBulkDelete,
}: LedgerViewProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const sortedTransactions = useMemo(() => {
    return [...transactions].sort((a, b) => {
      let comparison = 0;
      if (sortField === 'date') {
        comparison = a.date.localeCompare(b.date);
        if (comparison === 0) {
          comparison = a.createdAt.localeCompare(b.createdAt);
        }
      } else if (sortField === 'amount') {
        const signedA = a.type === 'expense' ? -a.amount : a.amount;
        const signedB = b.type === 'expense' ? -b.amount : b.amount;
        comparison = signedA - signedB;
      } else {
        comparison = a.title.localeCompare(b.title);
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [transactions, sortField, sortDirection]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'title' ? 'asc' : 'desc');
    }
  };

  const visibleIds = useMemo(
    () => sortedTransactions.map((t) => t.id),
    [sortedTransactions]
  );

  const selectedVisibleIds = useMemo(
    () => visibleIds.filter((id) => selectedIds.has(id)),
    [visibleIds, selectedIds]
  );

  const allVisibleSelected =
    visibleIds.length > 0 && selectedVisibleIds.length === visibleIds.length;

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(visibleIds));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <section
      aria-label="Expense ledger"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search merchant, category, or notes..."
              aria-label="Search transactions"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:border-teal-700"
            />
          </div>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg shrink-0">
            {(['all', 'expense', 'income'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onTypeFilterChange(option)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  typeFilter === option
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option === 'all' ? 'All' : option === 'expense' ? 'Expenses' : 'Income'}
              </button>
            ))}
          </div>

          <select
            value={categoryFilter}
            onChange={(event) =>
              onCategoryFilterChange(event.target.value as 'all' | ExpenseCategory)
            }
            aria-label="Filter by category"
            className="px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-700 focus:border-teal-700"
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Reset Filters
            </button>
          )}
        </div>

        {selectedVisibleIds.length > 0 && (
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-medium text-slate-600 font-mono tabular-nums">
              {selectedVisibleIds.length} selected
            </span>
            <button
              type="button"
              onClick={() => {
                onRequestBulkDelete(selectedVisibleIds);
                setSelectedIds(new Set());
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Selected</span>
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {sortedTransactions.length === 0 ? (
        <div className="px-6 py-16 text-center max-w-md mx-auto">
          <h3 className="text-base font-semibold text-slate-900">
            {hasActiveFilters ? 'No matching transactions' : 'No transactions recorded yet'}
          </h3>
          <p className="mt-1.5 text-sm text-slate-500">
            {hasActiveFilters
              ? 'Try clearing your search or category filter to view your full ledger.'
              : 'Add your first expense or income entry to start tracking spending and category budgets.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onResetFilters}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onAddNew}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Log First Entry</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="w-10 px-4 py-2.5">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all visible transactions"
                    className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                  />
                </th>
                <th className="px-4 py-2.5 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('date')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors"
                  >
                    <span>Date</span>
                    <ArrowDownUp className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => toggleSort('title')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors"
                  >
                    <span>Description & Details</span>
                    <ArrowDownUp className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-2.5 whitespace-nowrap hidden md:table-cell">
                  Category
                </th>
                <th className="px-4 py-2.5 whitespace-nowrap hidden sm:table-cell">
                  Method
                </th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleSort('amount')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 transition-colors ml-auto"
                  >
                    <span>Amount</span>
                    <ArrowDownUp className="w-3 h-3" />
                  </button>
                </th>
                <th className="px-4 py-2.5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {sortedTransactions.map((tx) => {
                const isSelected = selectedIds.has(tx.id);
                return (
                  <tr
                    key={tx.id}
                    className={`transition-colors ${
                      isSelected ? 'bg-teal-50/40' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="px-4 py-2.5 align-middle">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectRow(tx.id)}
                        aria-label={`Select ${tx.title}`}
                        className="w-4 h-4 rounded border-slate-300 text-teal-700 focus:ring-teal-700"
                      />
                    </td>
                    <td className="px-4 py-2.5 align-middle font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap">
                      {formatDateShort(tx.date)}
                    </td>
                    <td className="px-4 py-2.5 align-middle min-w-[200px]">
                      <div className="font-medium text-slate-900 truncate max-w-xs">
                        {tx.title}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                        <span className="md:hidden">{tx.category}</span>
                        {tx.notes && (
                          <>
                            <span className="md:hidden" aria-hidden="true">·</span>
                            <span className="truncate max-w-xs">{tx.notes}</span>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2.5 align-middle text-xs text-slate-600 whitespace-nowrap hidden md:table-cell">
                      {tx.category}
                    </td>
                    <td className="px-4 py-2.5 align-middle text-xs text-slate-500 whitespace-nowrap hidden sm:table-cell">
                      {tx.paymentMethod}
                    </td>
                    <td
                      className={`px-4 py-2.5 align-middle text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                        tx.type === 'income' ? 'text-emerald-700' : 'text-slate-900'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </td>
                    <td className="px-4 py-2.5 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          aria-label={`Edit ${tx.title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDelete(tx)}
                          aria-label={`Delete ${tx.title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors whitespace-nowrap shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
