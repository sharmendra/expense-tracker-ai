'use client';

import { useState, useCallback } from 'react';
import { Pencil, Trash2, ChevronUp, ChevronDown, ChevronsUpDown, ReceiptText } from 'lucide-react';
import { Expense, SortField, SortDirection } from '@/types/expense';
import { useExpenses } from '@/contexts/ExpenseContext';
import {
  formatCurrency,
  formatDate,
  CATEGORY_BADGE_CLASSES,
  CATEGORY_ICONS,
} from '@/lib/utils';
import ExpenseForm from './ExpenseForm';

interface DeleteConfirmProps {
  expense: Expense;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirm({ expense, onConfirm, onCancel }: DeleteConfirmProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-slide-up">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5 text-red-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">Delete Expense</h3>
            <p className="text-xs text-slate-500">This action cannot be undone</p>
          </div>
        </div>
        <div className="p-3 bg-slate-50 rounded-xl mb-5 border border-slate-100">
          <p className="text-sm font-medium text-slate-700">{expense.description}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {formatCurrency(expense.amount)} · {formatDate(expense.date)}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function SortIcon({ field, current, direction }: { field: SortField; current: SortField; direction: SortDirection }) {
  if (field !== current) return <ChevronsUpDown className="w-3.5 h-3.5 text-slate-300" />;
  return direction === 'asc'
    ? <ChevronUp className="w-3.5 h-3.5 text-indigo-500" />
    : <ChevronDown className="w-3.5 h-3.5 text-indigo-500" />;
}

export default function ExpenseList() {
  const { filteredExpenses, deleteExpense, isLoaded } = useExpenses();
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);

  const handleSort = useCallback((field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }, [sortField]);

  const sorted = [...filteredExpenses].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'date') cmp = a.date.localeCompare(b.date);
    else if (sortField === 'amount') cmp = a.amount - b.amount;
    else if (sortField === 'category') cmp = a.category.localeCompare(b.category);
    return sortDir === 'asc' ? cmp : -cmp;
  });

  if (!isLoaded) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (sorted.length === 0) {
    return (
      <div className="py-16 text-center">
        <ReceiptText className="w-12 h-12 text-slate-200 mx-auto mb-3" />
        <p className="text-sm font-medium text-slate-500">No expenses found</p>
        <p className="text-xs text-slate-400 mt-1">Try adjusting your filters or add a new expense</p>
      </div>
    );
  }

  const HEADER_BTN = 'flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-700 transition-colors';

  return (
    <>
      {/* Table (desktop) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="pb-2.5 pr-4 text-left">
                <button className={HEADER_BTN} onClick={() => handleSort('date')}>
                  Date <SortIcon field="date" current={sortField} direction={sortDir} />
                </button>
              </th>
              <th className="pb-2.5 pr-4 text-left">
                <button className={HEADER_BTN} onClick={() => handleSort('category')}>
                  Category <SortIcon field="category" current={sortField} direction={sortDir} />
                </button>
              </th>
              <th className="pb-2.5 pr-4 text-left">
                <span className={`${HEADER_BTN} cursor-default`}>Description</span>
              </th>
              <th className="pb-2.5 pr-4 text-right">
                <button className={HEADER_BTN + ' ml-auto'} onClick={() => handleSort('amount')}>
                  Amount <SortIcon field="amount" current={sortField} direction={sortDir} />
                </button>
              </th>
              <th className="pb-2.5 text-right">
                <span className={`${HEADER_BTN} cursor-default ml-auto`}>Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {sorted.map((expense) => (
              <tr key={expense.id} className="group hover:bg-slate-50/60 transition-colors">
                <td className="py-3 pr-4 text-sm text-slate-500 whitespace-nowrap">
                  {formatDate(expense.date)}
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full border ${CATEGORY_BADGE_CLASSES[expense.category]}`}
                  >
                    {CATEGORY_ICONS[expense.category]} {expense.category}
                  </span>
                </td>
                <td className="py-3 pr-4 text-sm text-slate-700 max-w-xs truncate">
                  {expense.description}
                </td>
                <td className="py-3 pr-4 text-sm font-bold text-slate-800 text-right whitespace-nowrap">
                  {formatCurrency(expense.amount)}
                </td>
                <td className="py-3 text-right">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setEditExpense(expense)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(expense)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Card list (mobile) */}
      <div className="md:hidden space-y-2">
        {sorted.map((expense) => (
          <div
            key={expense.id}
            className="flex items-center gap-3 p-3.5 bg-white rounded-xl border border-slate-100 shadow-sm"
          >
            <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-base shrink-0">
              {CATEGORY_ICONS[expense.category]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-700 truncate">{expense.description}</p>
              <p className="text-xs text-slate-400">
                {formatDate(expense.date)} · {expense.category}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-sm font-bold text-slate-800">
                {formatCurrency(expense.amount)}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setEditExpense(expense)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeleteTarget(expense)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modals */}
      {editExpense && (
        <ExpenseForm editExpense={editExpense} onClose={() => setEditExpense(null)} />
      )}
      {deleteTarget && (
        <DeleteConfirm
          expense={deleteTarget}
          onConfirm={() => {
            deleteExpense(deleteTarget.id);
            setDeleteTarget(null);
          }}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </>
  );
}
