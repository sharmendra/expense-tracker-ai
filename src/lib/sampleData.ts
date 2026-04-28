import { Expense } from '@/types/expense';
import { generateId } from './utils';

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const SAMPLE_EXPENSES: Expense[] = [
  // Current month
  { id: generateId(), date: daysAgo(1),  amount: 14.50,  category: 'Food',           description: 'Lunch at Thai Kitchen',        createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(2),  amount: 52.00,  category: 'Shopping',        description: 'Amazon order — books',          createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(3),  amount: 9.99,   category: 'Entertainment',   description: 'Netflix subscription',          createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(4),  amount: 45.00,  category: 'Transportation',  description: 'Weekly bus pass',               createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(5),  amount: 120.00, category: 'Bills',           description: 'Electric bill',                 createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(6),  amount: 32.75,  category: 'Food',            description: 'Grocery run — Whole Foods',     createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(7),  amount: 18.00,  category: 'Entertainment',   description: 'Movie tickets',                 createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(9),  amount: 87.50,  category: 'Shopping',        description: 'New shoes',                     createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(10), amount: 22.00,  category: 'Food',            description: 'Coffee & breakfast meeting',    createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(12), amount: 15.00,  category: 'Transportation',  description: 'Uber ride downtown',            createdAt: new Date().toISOString() },
  // Last month
  { id: generateId(), date: daysAgo(35), amount: 1200.00, category: 'Bills',          description: 'Monthly rent',                  createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(36), amount: 65.00,  category: 'Food',            description: 'Dinner with friends',           createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(38), amount: 29.99,  category: 'Entertainment',   description: 'Spotify + Apple Music',         createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(40), amount: 110.00, category: 'Shopping',        description: 'Clothing haul',                 createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(42), amount: 78.00,  category: 'Transportation',  description: 'Gas fill-up',                   createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(44), amount: 55.00,  category: 'Food',            description: 'Weekly groceries',              createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(46), amount: 200.00, category: 'Bills',           description: 'Internet + phone bundle',       createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(50), amount: 40.00,  category: 'Entertainment',   description: 'Concert tickets',               createdAt: new Date().toISOString() },
  // 2 months ago
  { id: generateId(), date: daysAgo(65), amount: 1200.00, category: 'Bills',          description: 'Monthly rent',                  createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(66), amount: 95.00,  category: 'Shopping',        description: 'Electronics accessories',       createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(68), amount: 48.00,  category: 'Food',            description: 'Sushi dinner',                  createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(70), amount: 35.00,  category: 'Transportation',  description: 'Train tickets',                 createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(72), amount: 14.99,  category: 'Entertainment',   description: 'Disney+ subscription',          createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(75), amount: 175.00, category: 'Bills',           description: 'Insurance premium',             createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(78), amount: 62.00,  category: 'Food',            description: 'Weekly groceries',              createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(80), amount: 130.00, category: 'Shopping',        description: 'Home decor items',              createdAt: new Date().toISOString() },
  // 3 months ago
  { id: generateId(), date: daysAgo(95),  amount: 1200.00, category: 'Bills',         description: 'Monthly rent',                  createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(97),  amount: 42.00,  category: 'Food',           description: 'Brunch outing',                 createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(99),  amount: 60.00,  category: 'Transportation', description: 'Monthly parking pass',          createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(102), amount: 25.00,  category: 'Entertainment',  description: 'Books — Amazon Kindle',         createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(105), amount: 88.00,  category: 'Shopping',       description: 'Sports equipment',              createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(108), amount: 150.00, category: 'Bills',          description: 'Utility bills',                 createdAt: new Date().toISOString() },
  { id: generateId(), date: daysAgo(110), amount: 55.00,  category: 'Food',           description: 'Grocery shopping',              createdAt: new Date().toISOString() },
];
