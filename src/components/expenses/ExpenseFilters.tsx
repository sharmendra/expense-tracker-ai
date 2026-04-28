'use client';

import { Search, SlidersHorizontal, Download, X } from 'lucide-react';
import { useExpenses } from '@/contexts/ExpenseContext';
import { exportToCSV } from '@/lib/export';
import { CATEGORIES, CATEGORY_ICONS } from '@/lib/utils';
import { Category } from '@/types/expense';

interface Props {
  onAdd: () => void;
}

export default function ExpenseFilters({ onAdd }: Props) {
  const { filters, setFilters, resetFilters, filteredExpenses, expenses } = useExpenses();

  const hasActiveFilters =
    filters.startDate || filters.endDate || filters.category !== 'All' || filters.search;

  return (
    <div className="space-y-3">
      {/* Top row: search + add button */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by description or category…"
            value={filters.search}
            onChange={(e) => setFilters({ search: e.target.value })}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-white text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
          />
        </div>
        <button
          onClick={onAdd}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shrink-0 flex items-center gap-1.5"
        >
          <span className="text-base leading-none">+</span>
          Add Expense
        </button>
      </div>

      {/* Second row: filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <SlidersHorizontal className="w-4 h-4 text-slate-400 shrink-0" />

        {/* Date range */}
        <div className="flex items-center gap-1.5">
          <input
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) => setFilters({ startDate: e.target.value })}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
          />
          <span className="text-slate-400 text-xs">to</span>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => setFilters({ endDate: e.target.value })}
            className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
          />
        </div>

        {/* Category filter */}
        <select
          value={filters.category}
          onChange={(e) => setFilters({ category: e.target.value as Category | 'All' })}
          className="text-xs px-2.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_ICONS[cat]} {cat}
            </option>
          ))}
        </select>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-3 h-3" />
            Clear
          </button>
        )}

        {/* Spacer */}
        <div className="flex-1" />

        {/* Result count */}
        <span className="text-xs text-slate-400">
          {filteredExpenses.length} of {expenses.length} results
        </span>

        {/* Export CSV */}
        <button
          onClick={() => exportToCSV(filteredExpenses)}
          disabled={filteredExpenses.length === 0}
          title="Export to CSV"
          className="flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-800 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV
        </button>
      </div>
    </div>
  );
}
