'use client';

import { useState, useEffect, useRef } from 'react';
import { X, DollarSign, CalendarDays, Tag, FileText, Loader2 } from 'lucide-react';
import { Expense, Category } from '@/types/expense';
import { useExpenses } from '@/contexts/ExpenseContext';
import { CATEGORIES, CATEGORY_ICONS, todayISO } from '@/lib/utils';

interface Props {
  editExpense?: Expense | null;
  onClose: () => void;
}

interface FormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

interface FormErrors {
  date?: string;
  amount?: string;
  category?: string;
  description?: string;
}

const INITIAL_FORM: FormData = {
  date: todayISO(),
  amount: '',
  category: 'Food',
  description: '',
};

export default function ExpenseForm({ editExpense, onClose }: Props) {
  const { addExpense, updateExpense } = useExpenses();
  const [form, setForm] = useState<FormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const firstInputRef = useRef<HTMLInputElement>(null);

  const isEditing = Boolean(editExpense);

  // Populate form when editing
  useEffect(() => {
    if (editExpense) {
      setForm({
        date: editExpense.date,
        amount: editExpense.amount.toString(),
        category: editExpense.category,
        description: editExpense.description,
      });
    }
  }, [editExpense]);

  // Focus first input on mount
  useEffect(() => {
    setTimeout(() => firstInputRef.current?.focus(), 50);
  }, []);

  // Escape to close
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  function validate(): boolean {
    const errs: FormErrors = {};
    if (!form.date) errs.date = 'Date is required';
    if (!form.amount) {
      errs.amount = 'Amount is required';
    } else if (isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      errs.amount = 'Enter a valid positive amount';
    } else if (Number(form.amount) > 1_000_000) {
      errs.amount = 'Amount seems too large';
    }
    if (!form.category) errs.category = 'Category is required';
    if (!form.description.trim()) {
      errs.description = 'Description is required';
    } else if (form.description.trim().length < 2) {
      errs.description = 'Description must be at least 2 characters';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function handleChange<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    // Small delay for perceived feedback
    await new Promise((r) => setTimeout(r, 200));
    const data = {
      date: form.date,
      amount: parseFloat(Number(form.amount).toFixed(2)),
      category: form.category,
      description: form.description.trim(),
    };
    if (isEditing && editExpense) {
      updateExpense(editExpense.id, data);
    } else {
      addExpense(data);
    }
    setIsSubmitting(false);
    onClose();
  }

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Modal */}
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-bold text-slate-800">
            {isEditing ? 'Edit Expense' : 'Add New Expense'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {/* Date */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              <CalendarDays className="w-3 h-3 inline mr-1" />Date
            </label>
            <input
              ref={firstInputRef}
              type="date"
              value={form.date}
              max={todayISO()}
              onChange={(e) => handleChange('date', e.target.value)}
              className={`w-full text-sm px-3 py-2.5 rounded-xl border bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition ${
                errors.date ? 'border-red-300 focus:ring-red-400' : 'border-slate-200'
              }`}
            />
            {errors.date && <p className="mt-1 text-xs text-red-500">{errors.date}</p>}
          </div>

          {/* Amount */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              <DollarSign className="w-3 h-3 inline mr-1" />Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">$</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                className={`w-full text-sm pl-7 pr-3 py-2.5 rounded-xl border bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition ${
                  errors.amount ? 'border-red-300 focus:ring-red-400' : 'border-slate-200'
                }`}
              />
            </div>
            {errors.amount && <p className="mt-1 text-xs text-red-500">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              <Tag className="w-3 h-3 inline mr-1" />Category
            </label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleChange('category', cat)}
                  className={`flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-xs font-medium transition-all ${
                    form.category === cat
                      ? 'border-indigo-400 bg-indigo-50 text-indigo-700 shadow-sm'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <span className="text-base">{CATEGORY_ICONS[cat]}</span>
                  <span>{cat}</span>
                </button>
              ))}
            </div>
            {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              <FileText className="w-3 h-3 inline mr-1" />Description
            </label>
            <textarea
              rows={2}
              placeholder="What did you spend on?"
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className={`w-full text-sm px-3 py-2.5 rounded-xl border bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition resize-none ${
                errors.description ? 'border-red-300 focus:ring-red-400' : 'border-slate-200'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">{errors.description}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-70 flex items-center justify-center gap-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? 'Save Changes' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
