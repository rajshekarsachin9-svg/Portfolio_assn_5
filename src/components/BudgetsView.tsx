import { useMemo, useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { EXPENSE_CATEGORIES } from '../data/seedExpenses';
import { CategoryBudgets, ExpenseCategory, Transaction } from '../types/expense';
import { formatCurrency } from '../utils/formatters';

interface BudgetsViewProps {
  transactions: Transaction[];
  budgets: CategoryBudgets;
  onUpdateBudget: (category: Exclude<ExpenseCategory, 'Income'>, limit: number) => void;
  periodLabel: string;
}

export function BudgetsView({
  transactions,
  budgets,
  onUpdateBudget,
  periodLabel,
}: BudgetsViewProps) {
  const [editingCategory, setEditingCategory] = useState<Exclude<ExpenseCategory, 'Income'> | null>(
    null
  );
  const [draftValue, setDraftValue] = useState('');

  const rows = useMemo(() => {
    return EXPENSE_CATEGORIES.map((category) => {
      const spent = transactions
        .filter((tx) => tx.type === 'expense' && tx.category === category)
        .reduce((sum, tx) => sum + tx.amount, 0);
      const limit = budgets[category] ?? 0;
      const remaining = limit - spent;
      const pct = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
      const status =
        remaining < 0 ? 'Over Budget' : pct >= 85 ? 'Near Limit' : 'On Track';
      return {
        category,
        spent,
        limit,
        remaining,
        pct,
        status,
      };
    });
  }, [transactions, budgets]);

  const startEditing = (category: Exclude<ExpenseCategory, 'Income'>, currentLimit: number) => {
    setEditingCategory(category);
    setDraftValue(String(currentLimit));
  };

  const commitEdit = (category: Exclude<ExpenseCategory, 'Income'>) => {
    const parsed = Number(draftValue);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onUpdateBudget(category, Math.round(parsed * 100) / 100);
    }
    setEditingCategory(null);
  };

  return (
    <section
      aria-label="Category budgets"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Monthly Category Budgets
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust spending limits per category · Comparing against {periodLabel}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
              <th className="px-6 py-2.5">Category</th>
              <th className="px-4 py-2.5 text-right whitespace-nowrap">Spent</th>
              <th className="px-4 py-2.5 text-right whitespace-nowrap">Monthly Limit</th>
              <th className="px-4 py-2.5 text-right whitespace-nowrap">Remaining</th>
              <th className="px-4 py-2.5 w-48 hidden md:table-cell">Utilization</th>
              <th className="px-4 py-2.5 whitespace-nowrap">Status</th>
              <th className="px-6 py-2.5 text-right whitespace-nowrap">Edit Limit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm">
            {rows.map((row) => {
              const isEditing = editingCategory === row.category;
              return (
                <tr key={row.category} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3 font-medium text-slate-900 whitespace-nowrap">
                    {row.category}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {formatCurrency(row.spent)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-900 whitespace-nowrap">
                    {isEditing ? (
                      <input
                        type="number"
                        min="0"
                        step="10"
                        autoFocus
                        value={draftValue}
                        onChange={(event) => setDraftValue(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') commitEdit(row.category);
                          if (event.key === 'Escape') setEditingCategory(null);
                        }}
                        aria-label={`Monthly limit for ${row.category}`}
                        className="w-28 px-2.5 py-1 text-right text-sm font-mono tabular-nums bg-white border border-teal-700 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-700"
                      />
                    ) : (
                      formatCurrency(row.limit)
                    )}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-mono tabular-nums font-medium whitespace-nowrap ${
                      row.remaining < 0 ? 'text-red-600' : 'text-slate-700'
                    }`}
                  >
                    {row.remaining < 0 ? '-' : ''}
                    {formatCurrency(Math.abs(row.remaining))}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-2 bg-slate-100 rounded-sm overflow-hidden">
                        <div
                          className={`h-full rounded-sm ${
                            row.remaining < 0
                              ? 'bg-red-600'
                              : row.pct >= 85
                                ? 'bg-amber-600'
                                : 'bg-teal-700'
                          }`}
                          style={{ width: `${Math.min(100, row.pct)}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-500 w-10 text-right">
                        {Math.round(row.pct)}%
                      </span>
                    </div>
                  </td>
                  <td
                    className={`px-4 py-3 text-xs font-medium whitespace-nowrap ${
                      row.status === 'Over Budget'
                        ? 'text-red-600'
                        : row.status === 'Near Limit'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {row.status}
                  </td>
                  <td className="px-6 py-3 text-right whitespace-nowrap">
                    {isEditing ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => commitEdit(row.category)}
                          aria-label={`Save limit for ${row.category}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-md transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCategory(null)}
                          aria-label={`Cancel editing ${row.category}`}
                          className="inline-flex items-center px-2 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => startEditing(row.category, row.limit)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
