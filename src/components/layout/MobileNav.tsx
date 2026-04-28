'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Receipt } from 'lucide-react';

const NAV_ITEMS = [
  { href: '/',         label: 'Dashboard', icon: LayoutDashboard },
  { href: '/expenses', label: 'Expenses',  icon: Receipt },
];

export default function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 flex">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 text-[11px] font-medium transition-colors ${
              active ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Icon className={`w-5 h-5 ${active ? 'text-indigo-600' : ''}`} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
