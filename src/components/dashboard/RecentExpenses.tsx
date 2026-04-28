'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useExpenses } from '@/contexts/ExpenseContext';
import {
  formatCurrency,
  formatDateShort,
  CATEGORY_BADGE_CLASSES,
  CATEGORY_ICONS,
} from '@/lib/utils';

export default function RecentExpenses() {
  const { expenses } = useExpenses();
  const recent = expenses.slice(0, 8);

  if (recent.length === 0) {
    return (
      <div className="py-10 text-center text-slate-400">
        <p className="text-3xl mb-2">💸</p>
        <p className="text-sm">No expenses yet</p>
        <p className="text-xs mt-1">Add your first expense to get started</p>
      </div>
    );
  }

  return (
    <div>
      <div className="space-y-1">
        {recent.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center gap-3 px-2 py-2.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            {/* Category icon bubble */}
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-sm shrink-0">
              {CATEGORY_ICONS[expense.category]}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-700 truncate">{expense.description}</p>
              <p className="text-xs text-slate-400">{formatDateShort(expense.date)}</p>
            </div>

            {/* Category badge + amount */}
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full border ${CATEGORY_BADGE_CLASSES[expense.category]}`}
              >
                {expense.category}
              </span>
              <span className="text-sm font-bold text-slate-800">
                {formatCurrency(expense.amount)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {expenses.length > 8 && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <Link
            href="/expenses"
            className="flex items-center justify-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            View all {expenses.length} expenses
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
