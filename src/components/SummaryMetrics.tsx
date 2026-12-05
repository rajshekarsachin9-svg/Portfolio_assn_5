import { formatCurrency } from '../utils/formatters';

interface SummaryMetricsProps {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  totalMonthlyBudget: number;
  expenseCount: number;
  incomeCount: number;
  periodLabel: string;
}

export function SummaryMetrics({
  totalIncome,
  totalExpenses,
  netBalance,
  totalMonthlyBudget,
  expenseCount,
  incomeCount,
  periodLabel,
}: SummaryMetricsProps) {
  const budgetRemaining = totalMonthlyBudget - totalExpenses;
  const budgetUsedPct =
    totalMonthlyBudget > 0 ? Math.round((totalExpenses / totalMonthlyBudget) * 100) : 0;

  return (
    <section
      aria-label="Financial summary"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
    >
      <div className="p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Net Balance</span>
          <span className="text-xs text-slate-400 truncate">{periodLabel}</span>
        </div>
        <p
          className={`text-2xl font-semibold font-mono tabular-nums tracking-tight ${
            netBalance >= 0 ? 'text-slate-900' : 'text-red-600'
          }`}
        >
          {netBalance < 0 ? '-' : ''}
          {formatCurrency(Math.abs(netBalance))}
        </p>
        <p className="text-xs text-slate-500">
          {incomeCount + expenseCount} recorded {incomeCount + expenseCount === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      <div className="p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Total Expenses</span>
          <span className="text-xs text-red-600 font-medium">Outflow</span>
        </div>
        <p className="text-2xl font-semibold font-mono tabular-nums tracking-tight text-slate-900">
          {formatCurrency(totalExpenses)}
        </p>
        <p className="text-xs text-slate-500">
          {expenseCount} {expenseCount === 1 ? 'expense' : 'expenses'}
        </p>
      </div>

      <div className="p-5 flex flex-col justify-between gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Total Income</span>
          <span className="text-xs text-emerald-700 font-medium">Inflow</span>
        </div>
        <p className="text-2xl font-semibold font-mono tabular-nums tracking-tight text-slate-900">
          {formatCurrency(totalIncome)}
        </p>
        <p className="text-xs text-slate-500">
          {incomeCount} {incomeCount === 1 ? 'deposit' : 'deposits'}
        </p>
      </div>

      <div className="p-5 flex flex-col justify-between gap-2 sm:border-t xl:border-t-0 border-slate-200">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-500">Budget Remaining</span>
          <span
            className={`text-xs font-medium ${
              budgetRemaining < 0
                ? 'text-red-600'
                : budgetUsedPct >= 85
                  ? 'text-amber-600'
                  : 'text-teal-700'
            }`}
          >
            {budgetUsedPct}% used
          </span>
        </div>
        <p
          className={`text-2xl font-semibold font-mono tabular-nums tracking-tight ${
            budgetRemaining < 0 ? 'text-red-600' : 'text-slate-900'
          }`}
        >
          {budgetRemaining < 0 ? '-' : ''}
          {formatCurrency(Math.abs(budgetRemaining))}
        </p>
        <p className="text-xs text-slate-500 font-mono tabular-nums">
          of {formatCurrency(totalMonthlyBudget)} target
        </p>
      </div>
    </section>
  );
}
