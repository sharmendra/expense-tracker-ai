import type { Metadata } from 'next';
import './globals.css';
import { ExpenseProvider } from '@/contexts/ExpenseContext';
import Sidebar from '@/components/layout/Sidebar';
import MobileNav from '@/components/layout/MobileNav';
import ToastContainer from '@/components/layout/ToastContainer';

export const metadata: Metadata = {
  title: 'ExpenseAI — Personal Finance Tracker',
  description: 'Track and analyze your personal expenses with a clean, modern interface.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ExpenseProvider>
          <div className="flex min-h-screen">
            {/* Desktop sidebar */}
            <Sidebar />

            {/* Main content — offset by sidebar width on md+ */}
            <main className="flex-1 md:ml-60 min-h-screen pb-20 md:pb-0">
              {children}
            </main>

            {/* Mobile bottom nav */}
            <MobileNav />

            {/* Toast notifications */}
            <ToastContainer />
          </div>
        </ExpenseProvider>
      </body>
    </html>
  );
}
