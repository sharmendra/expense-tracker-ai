'use client';

import { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { useExpenses } from '@/contexts/ExpenseContext';
import {
  computeCategoryTotals,
  formatCurrency,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
} from '@/lib/utils';
import { Category } from '@/types/expense';

interface TooltipProps {
  active?: boolean;
  payload?: { name: string; value: number }[];
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const cat = payload[0].name as Category;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3">
      <div className="flex items-center gap-2 mb-1">
        <span>{CATEGORY_ICONS[cat]}</span>
        <p className="text-xs font-semibold text-slate-600">{cat}</p>
      </div>
      <p className="text-base font-bold text-slate-800">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export default function CategoryChart() {
  const { expenses } = useExpenses();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const totals = computeCategoryTotals(expenses);

  if (!mounted) {
    return <div className="h-48 flex items-center justify-center"><div className="w-32 h-32 rounded-full bg-slate-100 animate-pulse" /></div>;
  }

  if (totals.length === 0) {
    return (
      <div className="h-48 flex flex-col items-center justify-center text-slate-400 gap-2">
        <span className="text-3xl">📊</span>
        <p className="text-sm">No data yet</p>
      </div>
    );
  }

  const pieData = totals.map((t) => ({ name: t.category, value: t.total }));

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="w-full sm:w-48 h-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
            >
              {pieData.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={CATEGORY_COLORS[entry.name as Category]}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex-1 w-full space-y-2">
        {totals.map((t) => (
          <div key={t.category} className="flex items-center gap-2">
            <div
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: CATEGORY_COLORS[t.category] }}
            />
            <span className="text-xs text-slate-600 flex-1 truncate">
              {CATEGORY_ICONS[t.category]} {t.category}
            </span>
            <span className="text-xs font-semibold text-slate-700">
              {formatCurrency(t.total)}
            </span>
            <span className="text-[10px] text-slate-400 w-8 text-right">
              {t.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
