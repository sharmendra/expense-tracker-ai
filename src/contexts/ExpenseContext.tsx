'use client';

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { Expense, ExpenseFilters, Category } from '@/types/expense';
import { getStoredExpenses, persistExpenses } from '@/lib/storage';
import { SAMPLE_EXPENSES } from '@/lib/sampleData';
import { generateId } from '@/lib/utils';

// ── Types ─────────────────────────────────────────────────────────────────────

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

interface ExpenseContextType {
  // Data
  expenses: Expense[];
  isLoaded: boolean;
  // Filters
  filters: ExpenseFilters;
  setFilters: (f: Partial<ExpenseFilters>) => void;
  resetFilters: () => void;
  // CRUD
  addExpense: (e: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, e: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (id: string) => void;
  // Derived
  filteredExpenses: Expense[];
  totalAllTime: number;
  totalThisMonth: number;
  topCategory: Category | null;
  avgTransaction: number;
  // Toast
  toasts: Toast[];
  dismissToast: (id: string) => void;
}

// ── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_FILTERS: ExpenseFilters = {
  startDate: '',
  endDate: '',
  category: 'All',
  search: '',
};

// ── Context ───────────────────────────────────────────────────────────────────

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

// ── Provider ─────────────────────────────────────────────────────────────────

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [filters, setFiltersState] = useState<ExpenseFilters>(DEFAULT_FILTERS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = getStoredExpenses();
    if (stored.length > 0) {
      setExpenses(stored);
    } else {
      // Seed with sample data so the dashboard looks great out-of-the-box
      setExpenses(SAMPLE_EXPENSES);
    }
    setIsLoaded(true);
  }, []);

  // Persist whenever expenses change (after initial load)
  useEffect(() => {
    if (isLoaded) {
      persistExpenses(expenses);
    }
  }, [expenses, isLoaded]);

  // ── Toast helpers ──────────────────────────────────────────────────────────

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── CRUD ──────────────────────────────────────────────────────────────────

  const addExpense = useCallback(
    (data: Omit<Expense, 'id' | 'createdAt'>) => {
      const expense: Expense = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [expense, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
      showToast('Expense added successfully', 'success');
    },
    [showToast]
  );

  const updateExpense = useCallback(
    (id: string, data: Omit<Expense, 'id' | 'createdAt'>) => {
      setExpenses((prev) =>
        prev
          .map((e) => (e.id === id ? { ...e, ...data } : e))
          .sort((a, b) => b.date.localeCompare(a.date))
      );
      showToast('Expense updated successfully', 'success');
    },
    [showToast]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => prev.filter((e) => e.id !== id));
      showToast('Expense deleted', 'success');
    },
    [showToast]
  );

  // ── Filters ───────────────────────────────────────────────────────────────

  const setFilters = useCallback((partial: Partial<ExpenseFilters>) => {
    setFiltersState((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(DEFAULT_FILTERS);
  }, []);

  // ── Derived values ────────────────────────────────────────────────────────

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      if (filters.startDate && e.date < filters.startDate) return false;
      if (filters.endDate && e.date > filters.endDate) return false;
      if (filters.category !== 'All' && e.category !== filters.category) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (
          !e.description.toLowerCase().includes(q) &&
          !e.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [expenses, filters]);

  const totalAllTime = useMemo(
    () => expenses.reduce((s, e) => s + e.amount, 0),
    [expenses]
  );

  const totalThisMonth = useMemo(() => {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    return expenses
      .filter((e) => e.date.startsWith(monthKey))
      .reduce((s, e) => s + e.amount, 0);
  }, [expenses]);

  const topCategory = useMemo<Category | null>(() => {
    if (expenses.length === 0) return null;
    const totals: Partial<Record<Category, number>> = {};
    expenses.forEach((e) => {
      totals[e.category] = (totals[e.category] ?? 0) + e.amount;
    });
    return (Object.entries(totals) as [Category, number][]).sort(
      (a, b) => b[1] - a[1]
    )[0][0];
  }, [expenses]);

  const avgTransaction = useMemo(
    () => (expenses.length > 0 ? totalAllTime / expenses.length : 0),
    [totalAllTime, expenses.length]
  );

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        isLoaded,
        filters,
        setFilters,
        resetFilters,
        addExpense,
        updateExpense,
        deleteExpense,
        filteredExpenses,
        totalAllTime,
        totalThisMonth,
        topCategory,
        avgTransaction,
        toasts,
        dismissToast,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

// ── Hook ─────────────────────────────────────────────────────────────────────

export function useExpenses() {
  const ctx = useContext(ExpenseContext);
  if (!ctx) throw new Error('useExpenses must be used inside <ExpenseProvider>');
  return ctx;
}
