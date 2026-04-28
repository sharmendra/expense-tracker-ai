'use client';

import SummaryCards from '@/components/dashboard/SummaryCards';
import MonthlyChart from '@/components/dashboard/MonthlyChart';
import CategoryChart from '@/components/dashboard/CategoryChart';
import RecentExpenses from '@/components/dashboard/RecentExpenses';

export default function DashboardPage() {
  const now = new Date();
  const greeting = now.getHours() < 12
    ? 'Good morning'
    : now.getHours() < 17
    ? 'Good afternoon'
    : 'Good evening';

  return (
    <div className="px-4 md:px-8 py-6 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">{greeting} 👋</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Here&apos;s your spending overview for{' '}
          {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>
      </div>

      {/* Summary cards */}
      <SummaryCards />

      {/* Charts row */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly trend — spans 2 cols */}
        <div className="card lg:col-span-2">
          <div className="card-header">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Monthly Spending</h2>
              <p className="text-xs text-slate-400 mt-0.5">Last 6 months</p>
            </div>
          </div>
          <div className="card-body pt-2">
            <MonthlyChart />
          </div>
        </div>

        {/* Category breakdown */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="text-sm font-bold text-slate-800">By Category</h2>
              <p className="text-xs text-slate-400 mt-0.5">All time</p>
            </div>
          </div>
          <div className="card-body">
            <CategoryChart />
          </div>
        </div>
      </div>

      {/* Recent expenses */}
      <div className="mt-4">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Recent Expenses</h2>
              <p className="text-xs text-slate-400 mt-0.5">Latest transactions</p>
            </div>
          </div>
          <div className="card-body">
            <RecentExpenses />
          </div>
        </div>
      </div>
    </div>
  );
}
