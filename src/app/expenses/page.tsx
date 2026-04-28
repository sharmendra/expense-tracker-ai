'use client';

import { useState } from 'react';
import ExpenseFilters from '@/components/expenses/ExpenseFilters';
import ExpenseList from '@/components/expenses/ExpenseList';
import ExpenseForm from '@/components/expenses/ExpenseForm';
import { useExpenses } from '@/contexts/ExpenseContext';
import { formatCurrency } from '@/lib/utils';

export default function ExpensesPage() {
  const [showForm, setShowForm] = useState(false);
  const { filteredExpenses } = useExpenses();

  const filteredTotal = filteredExpenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="px-4 md:px-8 py-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Expenses</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage, filter, and export all your transactions
        </p>
      </div>

      {/* Main card */}
      <div className="card">
        {/* Filters */}
        <div className="px-5 py-4 border-b border-slate-100">
          <ExpenseFilters onAdd={() => setShowForm(true)} />
        </div>

        {/* Total bar */}
        {filteredExpenses.length > 0 && (
          <div className="px-5 py-2.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {filteredExpenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''} shown
            </span>
            <span className="text-xs font-bold text-slate-700">
              Total: {formatCurrency(filteredTotal)}
            </span>
          </div>
        )}

        {/* List */}
        <div className="px-5 py-4">
          <ExpenseList />
        </div>
      </div>

      {/* Add expense modal */}
      {showForm && <ExpenseForm onClose={() => setShowForm(false)} />}
    </div>
  );
}
