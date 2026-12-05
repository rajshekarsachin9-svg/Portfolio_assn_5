import { BarChart3, ListOrdered, RotateCcw, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { ActiveView } from '../types/expense';

interface SidebarProps {
  activeView: ActiveView;
  onSelectView: (view: ActiveView) => void;
  totalEntries: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onResetSampleData: () => void;
  onRequestClearAll: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string; icon: typeof ListOrdered }[] = [
  { id: 'ledger', label: 'Expense Ledger', icon: ListOrdered },
  { id: 'analytics', label: 'Spending Analytics', icon: BarChart3 },
  { id: 'budgets', label: 'Category Budgets', icon: SlidersHorizontal },
];

export function Sidebar({
  activeView,
  onSelectView,
  totalEntries,
  isMobileOpen,
  onCloseMobile,
  onResetSampleData,
  onRequestClearAll,
}: SidebarProps) {
  const sidebarBody = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200 w-60">
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
          ClearLedger
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-2 -mr-2 text-slate-500 hover:text-slate-900 rounded-lg"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav aria-label="Workspace navigation" className="flex-1 p-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'ledger' && (
                <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                  {totalEntries}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200 space-y-1">
        <p className="px-3 py-1 text-xs font-medium text-slate-400">Ledger Data</p>
        <button
          type="button"
          onClick={() => {
            onResetSampleData();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>Restore Sample Data</span>
        </button>
        <button
          type="button"
          disabled={totalEntries === 0}
          onClick={() => {
            onRequestClearAll();
            onCloseMobile();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap"
        >
          <Trash2 className="w-3.5 h-3.5 shrink-0" />
          <span>Clear All Entries</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{sidebarBody}</aside>
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/35"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full">{sidebarBody}</aside>
        </div>
      )}
    </>
  );
}
