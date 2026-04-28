'use client';

import { useState, useMemo, useEffect } from 'react';
import { X, Download, Calendar, Eye, Loader2 } from 'lucide-react';
import type { Expense, Category } from '@/types/expense';
import {
  CATEGORIES,
  CATEGORY_BADGE_CLASSES,
  CATEGORY_ICONS,
  formatCurrency,
  formatDate,
  todayISO,
} from '@/lib/utils';
import { exportToCSV, exportToJSON, exportToPDF, type ExportFormat } from '@/lib/export';

interface Props {
  expenses: Expense[];
  onClose: () => void;
}

const FORMAT_OPTIONS: {
  id: ExportFormat;
  label: string;
  ext: string;
  description: string;
  icon: string;
}[] = [
  { id: 'csv', label: 'CSV', ext: '.csv', icon: '⊞', description: 'Spreadsheet · Excel & Sheets compatible' },
  { id: 'json', label: 'JSON', ext: '.json', icon: '{ }', description: 'Structured data · developer-friendly' },
  { id: 'pdf', label: 'PDF', ext: '.pdf', icon: '▤', description: 'Print-ready report · open in new tab' },
];

const DATE_PRESETS = [
  {
    label: 'This Month',
    getDates: () => {
      const now = new Date();
      return {
        start: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`,
        end: todayISO(),
      };
    },
  },
  {
    label: 'Last 3 Months',
    getDates: () => {
      const now = new Date();
      const from = new Date(now.getFullYear(), now.getMonth() - 2, 1);
      return {
        start: `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, '0')}-01`,
        end: todayISO(),
      };
    },
  },
  {
    label: 'This Year',
    getDates: () => ({ start: `${new Date().getFullYear()}-01-01`, end: todayISO() }),
  },
  {
    label: 'All Time',
    getDates: () => ({ start: '', end: '' }),
  },
];

export default function ExportModal({ expenses, onClose }: Props) {
  const [format, setFormat] = useState<ExportFormat>('csv');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCats, setSelectedCats] = useState<Category[]>([...CATEGORIES]);
  const [filename, setFilename] = useState(`expenses-${todayISO()}`);
  const [activePreset, setActivePreset] = useState('All Time');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const filtered = useMemo(() => {
    return expenses.filter((e) => {
      if (startDate && e.date < startDate) return false;
      if (endDate && e.date > endDate) return false;
      if (!selectedCats.includes(e.category)) return false;
      return true;
    });
  }, [expenses, startDate, endDate, selectedCats]);

  const totalAmount = useMemo(() => filtered.reduce((s, e) => s + e.amount, 0), [filtered]);
  const preview = filtered.slice(0, 5);
  const ext = FORMAT_OPTIONS.find((f) => f.id === format)!.ext;

  const applyPreset = (preset: (typeof DATE_PRESETS)[0]) => {
    const { start, end } = preset.getDates();
    setStartDate(start);
    setEndDate(end);
    setActivePreset(preset.label);
  };

  const toggleCat = (cat: Category) => {
    setSelectedCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
    setActivePreset('');
  };

  const toggleAll = () =>
    setSelectedCats((prev) => (prev.length === CATEGORIES.length ? [] : [...CATEGORIES]));

  const handleExport = async () => {
    if (filtered.length === 0 || isExporting) return;
    setIsExporting(true);
    await new Promise((r) => setTimeout(r, 650));
    const name = filename.trim() || `expenses-${todayISO()}`;
    if (format === 'csv') exportToCSV(filtered, name);
    else if (format === 'json') exportToJSON(filtered, name);
    else exportToPDF(filtered, name);
    setIsExporting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Export Data</h2>
            <p className="text-xs text-slate-400 mt-0.5">Choose your format, filters, and filename</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* ── Scrollable body ── */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* Format */}
          <section>
            <SectionLabel>Export Format</SectionLabel>
            <div className="mt-2 grid grid-cols-3 gap-3">
              {FORMAT_OPTIONS.map((opt) => {
                const active = format === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setFormat(opt.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      active
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 hover:border-indigo-200 bg-white'
                    }`}
                  >
                    <div
                      className={`text-lg font-mono font-bold mb-1 ${
                        active ? 'text-indigo-600' : 'text-slate-400'
                      }`}
                    >
                      {opt.icon}
                    </div>
                    <div
                      className={`text-sm font-bold ${active ? 'text-indigo-700' : 'text-slate-700'}`}
                    >
                      {opt.label}
                      <span
                        className={`ml-1 text-xs font-normal ${
                          active ? 'text-indigo-400' : 'text-slate-400'
                        }`}
                      >
                        {opt.ext}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 leading-snug">
                      {opt.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Date range */}
          <section>
            <SectionLabel icon={<Calendar size={11} />}>Date Range</SectionLabel>
            <div className="mt-2 flex flex-wrap gap-2">
              {DATE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  onClick={() => applyPreset(p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    activePreset === p.label
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">From</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setActivePreset(''); }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">To</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => { setEndDate(e.target.value); setActivePreset(''); }}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>
            </div>
          </section>

          {/* Categories */}
          <section>
            <div className="flex items-center justify-between mb-2">
              <SectionLabel>Categories</SectionLabel>
              <button
                onClick={toggleAll}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
              >
                {selectedCats.length === CATEGORIES.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const on = selectedCats.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCat(cat)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                      on
                        ? `border ${CATEGORY_BADGE_CLASSES[cat]}`
                        : 'bg-slate-50 text-slate-400 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span>{CATEGORY_ICONS[cat]}</span>
                    {cat}
                    {on && <span className="opacity-70">✓</span>}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Filename */}
          <section>
            <SectionLabel>Filename</SectionLabel>
            <div className="mt-2 flex">
              <input
                type="text"
                value={filename}
                onChange={(e) =>
                  setFilename(e.target.value.replace(/[^\w\-]/g, '-'))
                }
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-l-lg border-r-0 focus:outline-none focus:ring-2 focus:ring-indigo-300"
                placeholder={`expenses-${todayISO()}`}
              />
              <span className="px-3 py-2 text-sm bg-slate-100 text-slate-500 border border-slate-200 rounded-r-lg">
                {ext}
              </span>
            </div>
          </section>

          {/* Preview */}
          <section>
            <SectionLabel icon={<Eye size={11} />}>
              Preview
            </SectionLabel>
            {filtered.length === 0 ? (
              <div className="mt-2 rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <p className="text-sm text-slate-400">No records match your filters</p>
              </div>
            ) : (
              <div className="mt-2 rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-50">
                      <Th>Date</Th>
                      <Th>Category</Th>
                      <Th right>Amount</Th>
                      <Th>Description</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((e) => (
                      <tr key={e.id} className="border-t border-slate-100">
                        <td className="px-3 py-2 text-slate-600 whitespace-nowrap">
                          {formatDate(e.date)}
                        </td>
                        <td className="px-3 py-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ${CATEGORY_BADGE_CLASSES[e.category]}`}
                          >
                            {CATEGORY_ICONS[e.category]} {e.category}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right font-medium text-slate-700 tabular-nums whitespace-nowrap">
                          {formatCurrency(e.amount)}
                        </td>
                        <td className="px-3 py-2 text-slate-500 max-w-[140px] truncate">
                          {e.description}
                        </td>
                      </tr>
                    ))}
                    {filtered.length > 5 && (
                      <tr className="border-t border-slate-100 bg-slate-50/60">
                        <td
                          colSpan={4}
                          className="px-3 py-2.5 text-center text-slate-400 text-[11px] italic"
                        >
                          +{filtered.length - 5} more records not shown
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* ── Footer ── */}
        <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between bg-slate-50/50">
          {/* Summary */}
          <div className="text-sm">
            {filtered.length > 0 ? (
              <span>
                <span className="font-semibold text-slate-700">{filtered.length}</span>
                <span className="text-slate-400"> record{filtered.length !== 1 ? 's' : ''} · </span>
                <span className="font-semibold text-indigo-600">{formatCurrency(totalAmount)}</span>
                <span className="text-slate-400"> total</span>
              </span>
            ) : (
              <span className="text-slate-400 text-sm">No records selected</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={filtered.length === 0 || isExporting}
              className="flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[160px] justify-center"
            >
              {isExporting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Exporting…
                </>
              ) : (
                <>
                  <Download size={14} />
                  Export {filtered.length} Record{filtered.length !== 1 ? 's' : ''}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Small helpers ─────────────────────────────────────────────────────────────

function SectionLabel({
  children,
  icon,
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
      {icon}
      {children}
    </p>
  );
}

function Th({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return (
    <th
      className={`px-3 py-2 font-semibold text-slate-500 ${right ? 'text-right' : 'text-left'}`}
    >
      {children}
    </th>
  );
}
