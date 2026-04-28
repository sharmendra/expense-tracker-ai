'use client';

import { TrendingUp, Calendar, Tag, BarChart2 } from 'lucide-react';
import { useExpenses } from '@/contexts/ExpenseContext';
import { formatCurrency, CATEGORY_ICONS } from '@/lib/utils';

interface CardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  gradient: string;
  iconBg: string;
}

function SummaryCard({ title, value, subtitle, icon, gradient, iconBg }: CardProps) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 ${gradient} shadow-sm border border-white/20`}>
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-slate-800 truncate">{value}</p>
          <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
        </div>
        <div className={`${iconBg} p-2.5 rounded-xl shrink-0 ml-3`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function SummaryCards() {
  const { totalAllTime, totalThisMonth, topCategory, avgTransaction, expenses } = useExpenses();

  const cards: CardProps[] = [
    {
      title: 'Total Spending',
      value: formatCurrency(totalAllTime),
      subtitle: `${expenses.length} transactions total`,
      icon: <TrendingUp className="w-5 h-5 text-indigo-600" />,
      gradient: 'bg-gradient-to-br from-indigo-50 to-white',
      iconBg: 'bg-indigo-100',
    },
    {
      title: 'This Month',
      value: formatCurrency(totalThisMonth),
      subtitle: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      icon: <Calendar className="w-5 h-5 text-violet-600" />,
      gradient: 'bg-gradient-to-br from-violet-50 to-white',
      iconBg: 'bg-violet-100',
    },
    {
      title: 'Top Category',
      value: topCategory
        ? `${CATEGORY_ICONS[topCategory]} ${topCategory}`
        : '—',
      subtitle: topCategory ? 'Highest spending category' : 'No expenses yet',
      icon: <Tag className="w-5 h-5 text-emerald-600" />,
      gradient: 'bg-gradient-to-br from-emerald-50 to-white',
      iconBg: 'bg-emerald-100',
    },
    {
      title: 'Avg. Transaction',
      value: expenses.length > 0 ? formatCurrency(avgTransaction) : '—',
      subtitle: 'Per expense average',
      icon: <BarChart2 className="w-5 h-5 text-amber-600" />,
      gradient: 'bg-gradient-to-br from-amber-50 to-white',
      iconBg: 'bg-amber-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <SummaryCard key={card.title} {...card} />
      ))}
    </div>
  );
}
