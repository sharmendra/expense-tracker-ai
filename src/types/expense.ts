export type Category =
  | 'Food'
  | 'Transportation'
  | 'Entertainment'
  | 'Shopping'
  | 'Bills'
  | 'Other';

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  amount: number;
  category: Category;
  description: string;
  createdAt: string; // ISO timestamp
}

export interface ExpenseFilters {
  startDate: string;
  endDate: string;
  category: Category | 'All';
  search: string;
}

export type SortField = 'date' | 'amount' | 'category';
export type SortDirection = 'asc' | 'desc';

export interface MonthlyData {
  month: string;
  total: number;
}

export interface CategoryTotal {
  category: Category;
  total: number;
  percentage: number;
}
