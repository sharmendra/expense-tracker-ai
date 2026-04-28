'use client';

import { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { useExpenses } from '@/contexts/ExpenseContext';
import { computeMonthlyTotals, getLastNMonths, formatCurrency } from '@/lib/utils';

interface TooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs font-semibold text-slate-500 mb-1">{label}</p>
      <p className="text-base font-bold text-slate-800">{formatCurrency(payload[0].value)}</p>
    </div>
  );
}

export default function MonthlyChart() {
  const { expenses } = useExpenses();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const months = getLastNMonths(6);
  const data = computeMonthlyTotals(expenses, months);
  const maxVal = Math.max(...data.map((d) => d.total), 1);
  const currentMonthLabel = data[data.length - 1]?.month;

  if (!mounted) {
    return (
      <div className="h-56 flex items-end gap-2 px-4 pb-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex-1 bg-slate-100 rounded-t-md animate-pulse"
            style={{ height: `${20 + Math.random() * 60}%` }}
          />
        ))}
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 4, right: 4, left: -10, bottom: 0 }} barSize={28}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis
          dataKey="month"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc', radius: 4 }} />
        <Bar dataKey="total" radius={[6, 6, 0, 0]}>
          {data.map((entry) => (
            <Cell
              key={entry.month}
              fill={entry.month === currentMonthLabel ? '#6366f1' : '#c7d2fe'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
