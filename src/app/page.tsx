'use client';

import { useState } from 'react';
import SummaryCards from '@/components/dashboard/SummaryCards';
import MonthlyChart from '@/components/dashboard/MonthlyChart';
import CategoryChart from '@/components/dashboard/CategoryChart';
import RecentExpenses from '@/components/dashboard/RecentExpenses';
import CloudExportPanel from '@/components/export/CloudExportPanel';
import { useExpenses } from '@/contexts/ExpenseContext';
import { Share2 } from 'lucide-react';

export default function DashboardPage() {
  const now = new Date();
  const { expenses } = useExpenses();
  const [showPanel, setShowPanel] = useState(false);

  const greeting =
    now.getHours() < 12
      ? 'Good morning'
      : now.getHours() < 17
      ? 'Good afternoon'
      : 'Good evening';

  return (
    <div className="px-4 md:px-8 py-6 max-w-7xl mx-auto">
      {showPanel && (
        <CloudExportPanel expenses={expenses} onClose={() => setShowPanel(false)} />
      )}

      {/* Page header */}
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">{greeting} 👋</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Here&apos;s your spending overview for{' '}
            {now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => setShowPanel(true)}
          disabled={expenses.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium rounded-lg hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm"
        >
          <Share2 size={15} />
          Export &amp; Share
        </button>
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
