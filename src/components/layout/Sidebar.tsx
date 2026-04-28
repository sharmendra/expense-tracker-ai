'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Receipt, TrendingUp, Wallet } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/',         label: 'Dashboard', icon: LayoutDashboard },
  { href: '/expenses', label: 'Expenses',  icon: Receipt },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex flex-col w-60 bg-slate-900 text-white min-h-screen fixed left-0 top-0 bottom-0 z-30">
      {/* Brand */}
      <div className="px-5 py-6 border-b border-slate-700/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white tracking-tight">ExpenseAI</p>
            <p className="text-[11px] text-slate-400">Personal finance tracker</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Menu
        </p>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 w-[18px] h-[18px] shrink-0" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Stats badge */}
        <div className="mt-6 mx-2 p-3 rounded-xl bg-slate-800/60 border border-slate-700/40">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-[11px] font-semibold text-slate-300">Quick Tip</span>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Your data is stored locally in your browser. Export to CSV to keep a backup.
          </p>
        </div>
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-slate-700/60">
        <p className="text-[10px] text-slate-600 text-center">
          Data stored in localStorage
        </p>
      </div>
    </aside>
  );
}
