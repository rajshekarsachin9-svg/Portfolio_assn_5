import { useMemo, useState } from 'react';
import { CATEGORY_COLORS, EXPENSE_CATEGORIES, PAYMENT_METHODS } from '../data/seedExpenses';
import { Transaction } from '../types/expense';
import { formatCurrency, formatDateShort } from '../utils/formatters';

interface AnalyticsViewProps {
  transactions: Transaction[];
  onAddNew: () => void;
}

export function AnalyticsView({ transactions, onAddNew }: AnalyticsViewProps) {
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);

  const expenses = useMemo(
    () => transactions.filter((tx) => tx.type === 'expense'),
    [transactions]
  );

  const totalExpenseSum = useMemo(
    () => expenses.reduce((sum, tx) => sum + tx.amount, 0),
    [expenses]
  );

  const categoryTotals = useMemo(() => {
    return EXPENSE_CATEGORIES.map((category) => {
      const items = expenses.filter((tx) => tx.category === category);
      const total = items.reduce((sum, tx) => sum + tx.amount, 0);
      const share = totalExpenseSum > 0 ? (total / totalExpenseSum) * 100 : 0;
      return {
        category,
        total,
        count: items.length,
        share,
        color: CATEGORY_COLORS[category],
      };
    }).sort((a, b) => b.total - a.total);
  }, [expenses, totalExpenseSum]);

  const paymentMethodTotals = useMemo(() => {
    return PAYMENT_METHODS.map((method) => {
      const items = expenses.filter((tx) => tx.paymentMethod === method);
      const total = items.reduce((sum, tx) => sum + tx.amount, 0);
      const share = totalExpenseSum > 0 ? (total / totalExpenseSum) * 100 : 0;
      return { method, total, count: items.length, share };
    }).sort((a, b) => b.total - a.total);
  }, [expenses, totalExpenseSum]);

  const dailySeries = useMemo(() => {
    const map = new Map<string, { date: string; expense: number; income: number }>();
    transactions.forEach((tx) => {
      const current = map.get(tx.date) || { date: tx.date, expense: 0, income: 0 };
      if (tx.type === 'expense') {
        current.expense += tx.amount;
      } else {
        current.income += tx.amount;
      }
      map.set(tx.date, current);
    });
    return Array.from(map.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-12);
  }, [transactions]);

  const maxDailyValue = useMemo(() => {
    if (dailySeries.length === 0) return 100;
    return Math.max(
      100,
      ...dailySeries.map((day) => Math.max(day.expense, day.income))
    );
  }, [dailySeries]);

  const activeDay = useMemo(
    () => dailySeries.find((d) => d.date === hoveredDate) || dailySeries[dailySeries.length - 1],
    [dailySeries, hoveredDate]
  );

  if (transactions.length === 0) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl px-6 py-16 text-center">
        <h3 className="text-base font-semibold text-slate-900">No analytics data available</h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
          Record expenses or deposits in your ledger to inspect category breakdowns and cashflow trends.
        </p>
        <button
          type="button"
          onClick={onAddNew}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
        >
          Log First Entry
        </button>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Category Spend Breakdown */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Expense Breakdown by Category
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Share of total spending for the selected period
            </p>
          </div>
          <span className="text-sm font-mono tabular-nums font-semibold text-slate-900">
            {formatCurrency(totalExpenseSum)}
          </span>
        </div>

        <div className="space-y-4">
          {categoryTotals.map((row) => (
            <div key={row.category} className="space-y-1.5">
              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="font-medium text-slate-800 truncate">{row.category}</span>
                <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums text-xs">
                  <span className="text-slate-500">
                    {row.count} {row.count === 1 ? 'item' : 'items'}
                  </span>
                  <span className="text-slate-400" aria-hidden="true">·</span>
                  <span className="text-slate-500 w-12 text-right">
                    {row.share.toFixed(1)}%
                  </span>
                  <span className="font-semibold text-slate-900 w-24 text-right">
                    {formatCurrency(row.total)}
                  </span>
                </div>
              </div>
              <div className="h-2 w-full bg-slate-100 rounded-sm overflow-hidden">
                <div
                  className="h-full rounded-sm transition-all duration-200"
                  style={{
                    width: `${Math.min(100, row.share)}%`,
                    backgroundColor: row.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Right Column: Daily Cashflow & Payment Methods */}
      <div className="lg:col-span-5 space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Daily Cashflow</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Last {dailySeries.length} active days
              </p>
            </div>
            {activeDay && (
              <div className="text-right font-mono tabular-nums text-xs">
                <div className="text-slate-500">{formatDateShort(activeDay.date)}</div>
                <div className="text-slate-900 font-medium">
                  Out {formatCurrency(activeDay.expense)} · In {formatCurrency(activeDay.income)}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2">
            <svg
              viewBox="0 0 420 170"
              className="w-full h-44 overflow-visible"
              role="img"
              aria-label="Daily income and expense bar chart"
            >
              {[0, 0.5, 1].map((tick) => {
                const y = 140 - tick * 120;
                return (
                  <line
                    key={tick}
                    x1={0}
                    y1={y}
                    x2={420}
                    y2={y}
                    stroke="#e2e8f0"
                    strokeDasharray={tick === 0 ? undefined : '3 3'}
                  />
                );
              })}

              {dailySeries.map((day, index) => {
                const slotWidth = 420 / Math.max(dailySeries.length, 1);
                const barWidth = Math.min(14, Math.max(6, slotWidth * 0.3));
                const centerX = index * slotWidth + slotWidth / 2;
                const expenseHeight = (day.expense / maxDailyValue) * 120;
                const incomeHeight = (day.income / maxDailyValue) * 120;
                const isActive = activeDay?.date === day.date;

                return (
                  <g
                    key={day.date}
                    onMouseEnter={() => setHoveredDate(day.date)}
                    onFocus={() => setHoveredDate(day.date)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={index * slotWidth}
                      y={10}
                      width={slotWidth}
                      height={145}
                      fill={isActive ? '#f8fafc' : 'transparent'}
                      rx={4}
                    />
                    <rect
                      x={centerX - barWidth - 1}
                      y={140 - incomeHeight}
                      width={barWidth}
                      height={Math.max(incomeHeight, day.income > 0 ? 3 : 0)}
                      fill="#15803d"
                      rx={2}
                    />
                    <rect
                      x={centerX + 1}
                      y={140 - expenseHeight}
                      width={barWidth}
                      height={Math.max(expenseHeight, day.expense > 0 ? 3 : 0)}
                      fill="#0f766e"
                      rx={2}
                    />
                    <text
                      x={centerX}
                      y={158}
                      textAnchor="middle"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      {day.date.slice(5)}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="flex items-center gap-5 text-xs text-slate-600 pt-2 border-t border-slate-100">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 inline-block" />
                Expenses
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700 inline-block" />
                Income
              </span>
            </div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Spending by Payment Method
            </h2>
          </div>
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-slate-200">
              {paymentMethodTotals.map((row) => (
                <tr key={row.method} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3 font-medium text-slate-800">{row.method}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 font-mono tabular-nums text-right">
                    {row.count} {row.count === 1 ? 'entry' : 'entries'}
                  </td>
                  <td className="px-6 py-3 font-mono tabular-nums font-semibold text-slate-900 text-right">
                    {formatCurrency(row.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
