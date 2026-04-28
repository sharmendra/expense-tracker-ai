import { Category, Expense, MonthlyData, CategoryTotal } from '@/types/expense';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  // Parse as local date to avoid timezone shift
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateShort(dateString: string): string {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const CATEGORIES: Category[] = [
  'Food',
  'Transportation',
  'Entertainment',
  'Shopping',
  'Bills',
  'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#10b981',
  Transportation: '#3b82f6',
  Entertainment: '#f59e0b',
  Shopping: '#ec4899',
  Bills: '#ef4444',
  Other: '#8b5cf6',
};

export const CATEGORY_ICONS: Record<Category, string> = {
  Food: '🍽️',
  Transportation: '🚗',
  Entertainment: '🎬',
  Shopping: '🛍️',
  Bills: '📄',
  Other: '📌',
};

export const CATEGORY_BADGE_CLASSES: Record<Category, string> = {
  Food: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Transportation: 'bg-blue-100 text-blue-700 border-blue-200',
  Entertainment: 'bg-amber-100 text-amber-700 border-amber-200',
  Shopping: 'bg-pink-100 text-pink-700 border-pink-200',
  Bills: 'bg-red-100 text-red-700 border-red-200',
  Other: 'bg-purple-100 text-purple-700 border-purple-200',
};

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getMonthKey(dateString: string): string {
  return dateString.substring(0, 7); // YYYY-MM
}

export function getMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function getLastNMonths(n: number): string[] {
  const months: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    );
  }
  return months;
}

export function computeMonthlyTotals(expenses: Expense[], months: string[]): MonthlyData[] {
  const totals: Record<string, number> = {};
  months.forEach((m) => (totals[m] = 0));
  expenses.forEach((e) => {
    const key = getMonthKey(e.date);
    if (key in totals) {
      totals[key] += e.amount;
    }
  });
  return months.map((m) => ({
    month: getMonthLabel(m),
    total: Math.round(totals[m] * 100) / 100,
  }));
}

export function computeCategoryTotals(expenses: Expense[]): CategoryTotal[] {
  const totals: Partial<Record<Category, number>> = {};
  let grandTotal = 0;
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] ?? 0) + e.amount;
    grandTotal += e.amount;
  });
  return (Object.entries(totals) as [Category, number][])
    .sort((a, b) => b[1] - a[1])
    .map(([category, total]) => ({
      category,
      total,
      percentage: grandTotal > 0 ? Math.round((total / grandTotal) * 100) : 0,
    }));
}

export function getCurrentMonthRange(): { startDate: string; endDate: string } {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    startDate: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-01`,
    endDate: `${end.getFullYear()}-${String(end.getMonth() + 1).padStart(2, '0')}-${String(end.getDate()).padStart(2, '0')}`,
  };
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function clsx(...classes: (string | false | undefined | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
