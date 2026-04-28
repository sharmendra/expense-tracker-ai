'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  X, Download, Cloud, Mail, Copy, RefreshCw, Loader2,
  Trash2, Check, Clock, Share2, Plus,
} from 'lucide-react';
import type { Expense } from '@/types/expense';
import { formatCurrency, formatDate, todayISO } from '@/lib/utils';
import { exportToCSV, exportToJSON, exportToPDF } from '@/lib/export';
import {
  type CloudService, type ExportRecord, type CloudConnections, type ScheduleConfig,
  loadHistory, loadConnections, loadSchedule,
  addToHistory, saveConnections, saveSchedule, clearHistory,
  generateShareToken, nextRunLabel, estimateSizeKb,
} from '@/lib/exportCloud';

// ── Constants ─────────────────────────────────────────────────────────────────

type Tab = 'templates' | 'integrations' | 'schedule' | 'history' | 'share';

const TEMPLATES = [
  {
    id: 'tax-report',
    name: 'Tax Report',
    icon: '📊',
    badge: 'Popular' as string | null,
    badgeClass: 'bg-amber-100 text-amber-700',
    description: 'Annual expenses grouped by category with subtotals — ready for your accountant.',
    format: 'csv' as const,
    filter: (ex: Expense[]) =>
      ex.filter((e) => e.date.startsWith(String(new Date().getFullYear()))),
  },
  {
    id: 'monthly-summary',
    name: 'Monthly Summary',
    icon: '📅',
    badge: 'PDF' as string | null,
    badgeClass: 'bg-blue-100 text-blue-700',
    description: "This month's spending as a polished printable report — great for review meetings.",
    format: 'pdf' as const,
    filter: (ex: Expense[]) => {
      const now = new Date();
      const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      return ex.filter((e) => e.date.startsWith(key));
    },
  },
  {
    id: 'budget-tracker',
    name: 'Budget Tracker',
    icon: '🎯',
    badge: null,
    badgeClass: '',
    description: 'Last 90 days in spreadsheet format — ideal for budget analysis and planning.',
    format: 'csv' as const,
    filter: (ex: Expense[]) => {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 90);
      const s = cutoff.toISOString().slice(0, 10);
      return ex.filter((e) => e.date >= s);
    },
  },
  {
    id: 'full-backup',
    name: 'Full Backup',
    icon: '💾',
    badge: null,
    badgeClass: '',
    description: 'Complete JSON export with all metadata — for migration or long-term archival.',
    format: 'json' as const,
    filter: (ex: Expense[]) => ex,
  },
];

const CLOUD_SERVICES = [
  {
    id: 'google-sheets' as CloudService,
    name: 'Google Sheets',
    icon: '📗',
    textColor: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    description: 'Sync data directly to a Google Sheets spreadsheet',
    fakeEmail: 'myaccount@gmail.com',
  },
  {
    id: 'dropbox' as CloudService,
    name: 'Dropbox',
    icon: '📦',
    textColor: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    description: 'Auto-save exports to your Dropbox folder',
    fakeEmail: 'myaccount@dropbox.com',
  },
  {
    id: 'onedrive' as CloudService,
    name: 'OneDrive',
    icon: '☁️',
    textColor: 'text-sky-700',
    bgColor: 'bg-sky-50',
    borderColor: 'border-sky-200',
    description: 'Backup to Microsoft OneDrive automatically',
    fakeEmail: 'myaccount@outlook.com',
  },
];

const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'templates', label: 'Templates', emoji: '📋' },
  { id: 'integrations', label: 'Integrations', emoji: '🔌' },
  { id: 'schedule', label: 'Schedule', emoji: '⏰' },
  { id: 'history', label: 'History', emoji: '🕐' },
  { id: 'share', label: 'Share', emoji: '🔗' },
];

// ── QR Code ───────────────────────────────────────────────────────────────────

function QRCode({ seed }: { seed: string }) {
  const N = 21;
  let h = 5381;
  for (let i = 0; i < seed.length; i++) {
    h = (((h << 5) + h) ^ seed.charCodeAt(i)) >>> 0;
  }

  const finderPixel = (x: number, y: number): boolean | null => {
    const check = (ox: number, oy: number): boolean | null => {
      const lx = x - ox, ly = y - oy;
      if (lx < 0 || lx > 6 || ly < 0 || ly > 6) return null;
      if (lx === 0 || lx === 6 || ly === 0 || ly === 6) return true;
      if (lx >= 2 && lx <= 4 && ly >= 2 && ly <= 4) return true;
      return false;
    };
    return check(0, 0) ?? check(N - 7, 0) ?? check(0, N - 7);
  };

  const CS = 6;
  const filled: { x: number; y: number }[] = [];

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const fp = finderPixel(x, y);
      let on: boolean;
      if (fp !== null) {
        on = fp;
      } else if (y === 6) {
        on = x % 2 === 0;
      } else if (x === 6) {
        on = y % 2 === 0;
      } else {
        let rng = h ^ Math.imul(x, 0x9e3779b9) ^ Math.imul(y, 0x517cc1b7);
        rng ^= rng >>> 16;
        rng = Math.imul(rng, 0x45d9f3b);
        rng ^= rng >>> 16;
        on = (rng & 1) === 1;
      }
      if (on) filled.push({ x, y });
    }
  }

  return (
    <svg
      width={N * CS}
      height={N * CS}
      viewBox={`0 0 ${N * CS} ${N * CS}`}
      className="rounded-lg border-4 border-white shadow-sm shrink-0"
    >
      <rect width={N * CS} height={N * CS} fill="white" />
      {filled.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x * CS} y={y * CS} width={CS} height={CS} fill="#0f172a" />
      ))}
    </svg>
  );
}

// ── Panel ─────────────────────────────────────────────────────────────────────

interface Props {
  expenses: Expense[];
  onClose: () => void;
}

export default function CloudExportPanel({ expenses, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('templates');
  const [connections, setConnections] = useState<CloudConnections>(loadConnections);
  const [schedule, setSchedule] = useState<ScheduleConfig>(loadSchedule);
  const [history, setHistory] = useState<ExportRecord[]>(loadHistory);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [shareExpiry, setShareExpiry] = useState<'7d' | '30d' | 'never'>('30d');
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const [emailInput, setEmailInput] = useState('sharmendravishwakarma@gmail.com');
  const [emailStatus, setEmailStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [connectingId, setConnectingId] = useState<CloudService | null>(null);
  const [syncingId, setSyncingId] = useState<CloudService | null>(null);
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [scheduleSaved, setScheduleSaved] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const connectedCount = useMemo(
    () => Object.values(connections).filter((c) => c.connected).length,
    [connections]
  );

  const refreshHistory = useCallback(() => setHistory(loadHistory()), []);

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleTemplateExport = useCallback(
    async (tmpl: (typeof TEMPLATES)[0]) => {
      const rows = tmpl.filter(expenses);
      if (!rows.length) return;
      setExportingId(tmpl.id);
      await new Promise((r) => setTimeout(r, 900));
      const filename = `${tmpl.id}-${todayISO()}`;
      if (tmpl.format === 'csv') exportToCSV(rows, filename);
      else if (tmpl.format === 'json') exportToJSON(rows, filename);
      else exportToPDF(rows, filename);
      addToHistory({
        templateName: tmpl.name,
        format: tmpl.format,
        recordCount: rows.length,
        destination: 'Local Download',
        sizeKb: estimateSizeKb(rows.length, tmpl.format),
      });
      refreshHistory();
      setExportingId(null);
    },
    [expenses, refreshHistory]
  );

  const handleConnect = useCallback(
    async (svc: CloudService, fakeEmail: string) => {
      setConnectingId(svc);
      await new Promise((r) => setTimeout(r, 1600));
      const updated: CloudConnections = {
        ...connections,
        [svc]: { connected: true, accountEmail: fakeEmail, lastSync: new Date().toISOString() },
      };
      setConnections(updated);
      saveConnections(updated);
      setConnectingId(null);
    },
    [connections]
  );

  const handleDisconnect = useCallback(
    (svc: CloudService) => {
      const updated: CloudConnections = { ...connections, [svc]: { connected: false } };
      setConnections(updated);
      saveConnections(updated);
    },
    [connections]
  );

  const handleSync = useCallback(
    async (svc: CloudService) => {
      setSyncingId(svc);
      await new Promise((r) => setTimeout(r, 1400));
      const svcDef = CLOUD_SERVICES.find((s) => s.id === svc)!;
      const updated: CloudConnections = {
        ...connections,
        [svc]: { ...connections[svc], lastSync: new Date().toISOString() },
      };
      setConnections(updated);
      saveConnections(updated);
      addToHistory({
        templateName: 'Full Backup',
        format: 'csv',
        recordCount: expenses.length,
        destination: svcDef.name,
        sizeKb: estimateSizeKb(expenses.length, 'csv'),
      });
      refreshHistory();
      setSyncingId(null);
    },
    [connections, expenses, refreshHistory]
  );

  const handleSendEmail = useCallback(async () => {
    if (!emailInput.includes('@')) return;
    setEmailStatus('sending');
    await new Promise((r) => setTimeout(r, 1300));
    addToHistory({
      templateName: 'Full Export',
      format: 'pdf',
      recordCount: expenses.length,
      destination: `Email → ${emailInput}`,
      sizeKb: estimateSizeKb(expenses.length, 'pdf'),
    });
    refreshHistory();
    setEmailStatus('sent');
    setTimeout(() => setEmailStatus('idle'), 3000);
  }, [emailInput, expenses, refreshHistory]);

  const handleSaveSchedule = useCallback(() => {
    saveSchedule(schedule);
    setScheduleSaved(true);
    setTimeout(() => setScheduleSaved(false), 2000);
  }, [schedule]);

  const handleGenerateLink = useCallback(() => {
    setShareToken(generateShareToken());
    setCopyState('idle');
  }, []);

  const shareUrl = shareToken ? `http://localhost:3000/share/${shareToken}` : null;

  const handleCopy = useCallback(() => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2000);
    });
  }, [shareUrl]);

  const handleClearHistory = useCallback(() => {
    clearHistory();
    setHistory([]);
  }, []);

  // ── Render helpers ────────────────────────────────────────────────────────

  const renderTemplatesTab = () => (
    <div className="p-5 space-y-3">
      <p className="text-xs text-slate-500 leading-relaxed">
        Pre-configured export templates. One click downloads the right data in the right format.
      </p>
      {TEMPLATES.map((tmpl) => {
        const rows = tmpl.filter(expenses);
        const loading = exportingId === tmpl.id;
        const total = rows.reduce((s, e) => s + e.amount, 0);
        return (
          <div
            key={tmpl.id}
            className="rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-200 hover:shadow-sm transition-all"
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl mt-0.5 shrink-0">{tmpl.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-semibold text-sm text-slate-800">{tmpl.name}</span>
                  {tmpl.badge && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${tmpl.badgeClass}`}>
                      {tmpl.badge}
                    </span>
                  )}
                  <span className="ml-auto text-[10px] font-mono bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">
                    .{tmpl.format}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{tmpl.description}</p>
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    {rows.length > 0
                      ? `${rows.length} records · ${formatCurrency(total)}`
                      : 'No data for this period'}
                  </span>
                  <button
                    onClick={() => handleTemplateExport(tmpl)}
                    disabled={rows.length === 0 || !!exportingId}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0"
                  >
                    {loading ? (
                      <><Loader2 size={11} className="animate-spin" /> Exporting…</>
                    ) : (
                      <><Download size={11} /> Export</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderIntegrationsTab = () => (
    <div className="p-5 space-y-5">
      <div>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Cloud Storage
        </p>
        <div className="space-y-3">
          {CLOUD_SERVICES.map((svc) => {
            const conn = connections[svc.id];
            const isConnecting = connectingId === svc.id;
            const isSyncing = syncingId === svc.id;
            return (
              <div
                key={svc.id}
                className={`rounded-xl border p-4 transition-all ${
                  conn.connected
                    ? `${svc.bgColor} ${svc.borderColor}`
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl shrink-0">{svc.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-semibold text-sm ${conn.connected ? svc.textColor : 'text-slate-700'}`}>
                        {svc.name}
                      </span>
                      {conn.connected && (
                        <span className="text-[10px] font-bold bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          <Check size={8} /> Connected
                        </span>
                      )}
                    </div>
                    {conn.connected ? (
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{conn.accountEmail}</p>
                    ) : (
                      <p className="text-xs text-slate-400 mt-0.5">{svc.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {conn.connected && (
                      <button
                        onClick={() => handleSync(svc.id)}
                        disabled={!!syncingId}
                        title="Sync now"
                        className={`p-1.5 rounded-lg transition-colors ${svc.bgColor} ${svc.textColor} hover:opacity-80 disabled:opacity-50`}
                      >
                        {isSyncing ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <RefreshCw size={13} />
                        )}
                      </button>
                    )}
                    <button
                      onClick={() =>
                        conn.connected
                          ? handleDisconnect(svc.id)
                          : handleConnect(svc.id, svc.fakeEmail)
                      }
                      disabled={isConnecting}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors disabled:opacity-60 ${
                        conn.connected
                          ? 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                          : 'bg-indigo-600 text-white hover:bg-indigo-700'
                      }`}
                    >
                      {isConnecting ? (
                        <span className="flex items-center gap-1">
                          <Loader2 size={10} className="animate-spin" /> Connecting…
                        </span>
                      ) : conn.connected ? (
                        'Disconnect'
                      ) : (
                        'Connect'
                      )}
                    </button>
                  </div>
                </div>
                {conn.connected && conn.lastSync && (
                  <p className="mt-2 text-[11px] text-slate-400 pl-11">
                    Last synced:{' '}
                    {new Date(conn.lastSync).toLocaleString('en-US', {
                      month: 'short', day: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Email */}
      <div>
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
          Email Report
        </p>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-2xl">📧</span>
            <div>
              <p className="font-semibold text-sm text-slate-800">Send via Email</p>
              <p className="text-xs text-slate-400">Delivers your full data as a PDF attachment</p>
            </div>
          </div>
          <input
            type="email"
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="recipient@example.com"
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 mb-2"
          />
          <button
            onClick={handleSendEmail}
            disabled={emailStatus !== 'idle' || !emailInput.includes('@')}
            className={`w-full flex items-center justify-center gap-2 py-2 text-sm font-medium rounded-lg transition-colors ${
              emailStatus === 'sent'
                ? 'bg-green-500 text-white'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed'
            }`}
          >
            {emailStatus === 'sending' ? (
              <><Loader2 size={13} className="animate-spin" /> Sending…</>
            ) : emailStatus === 'sent' ? (
              <><Check size={13} /> Sent!</>
            ) : (
              <><Mail size={13} /> Send Report</>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  const renderScheduleTab = () => {
    const connectedServices = CLOUD_SERVICES.filter((s) => connections[s.id].connected);
    const destinations = [
      { id: 'email', label: '📧 Email' },
      ...connectedServices.map((s) => ({ id: s.id, label: `${s.icon} ${s.name}` })),
    ];

    return (
      <div className="p-5 space-y-5">
        {/* Enable toggle */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
          <div>
            <p className="font-semibold text-sm text-slate-800">Automatic Backups</p>
            <p className="text-xs text-slate-400 mt-0.5">
              {schedule.enabled ? `Next: ${nextRunLabel(schedule)}` : 'Schedule recurring exports'}
            </p>
          </div>
          <button
            onClick={() => setSchedule((s) => ({ ...s, enabled: !s.enabled }))}
            className={`relative w-11 h-6 rounded-full transition-colors ${
              schedule.enabled ? 'bg-indigo-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                schedule.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className={`space-y-3 transition-opacity ${schedule.enabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
          {/* Frequency */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Frequency
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['daily', 'weekly', 'monthly'] as const).map((freq) => (
                <button
                  key={freq}
                  onClick={() => setSchedule((s) => ({ ...s, frequency: freq }))}
                  className={`py-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                    schedule.frequency === freq
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>

          {/* Time */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Time
            </p>
            <input
              type="time"
              value={schedule.time}
              onChange={(e) => setSchedule((s) => ({ ...s, time: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>

          {/* Template */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Export As
            </p>
            <select
              value={schedule.templateId}
              onChange={(e) => setSchedule((s) => ({ ...s, templateId: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
            >
              {TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
              ))}
            </select>
          </div>

          {/* Destination */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Send To
            </p>
            {destinations.length > 0 ? (
              <select
                value={schedule.destination}
                onChange={(e) =>
                  setSchedule((s) => ({ ...s, destination: e.target.value as ScheduleConfig['destination'] }))
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-300 bg-white"
              >
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            ) : (
              <div className="rounded-lg border border-dashed border-slate-200 p-3 text-center">
                <p className="text-xs text-slate-400">Connect a cloud service first</p>
                <button
                  onClick={() => setTab('integrations')}
                  className="mt-1 text-xs text-indigo-600 font-medium hover:underline"
                >
                  Go to Integrations →
                </button>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={handleSaveSchedule}
          className={`w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium rounded-lg transition-colors ${
            scheduleSaved
              ? 'bg-green-500 text-white'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {scheduleSaved ? (
            <><Check size={14} /> Schedule Saved!</>
          ) : (
            <><Clock size={14} /> Save Schedule</>
          )}
        </button>
      </div>
    );
  };

  const renderHistoryTab = () => {
    if (history.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-48 text-center px-6">
          <p className="text-3xl mb-3">📭</p>
          <p className="text-sm font-medium text-slate-600">No export history yet</p>
          <p className="text-xs text-slate-400 mt-1">
            Exports from Templates and Integrations appear here
          </p>
        </div>
      );
    }

    return (
      <div className="p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-slate-500">{history.length} export{history.length !== 1 ? 's' : ''}</p>
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 font-medium"
          >
            <Trash2 size={11} /> Clear All
          </button>
        </div>
        <div className="space-y-2">
          {history.map((rec) => (
            <div
              key={rec.id}
              className="rounded-xl border border-slate-100 bg-white p-3 hover:border-slate-200 transition-colors"
            >
              <div className="flex items-start gap-2">
                <span className="text-lg shrink-0">
                  {rec.format === 'csv' ? '📊' : rec.format === 'json' ? '📄' : '🖨️'}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-slate-700">{rec.templateName}</span>
                    <span className="text-[10px] font-mono bg-slate-100 text-slate-500 px-1 py-0.5 rounded uppercase">
                      .{rec.format}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap text-[11px] text-slate-400">
                    <span>
                      {new Date(rec.timestamp).toLocaleString('en-US', {
                        month: 'short', day: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </span>
                    <span className="text-slate-300">·</span>
                    <span>{rec.recordCount} records</span>
                    <span className="text-slate-300">·</span>
                    <span className="truncate max-w-[120px]">{rec.destination}</span>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 shrink-0">{rec.sizeKb} KB</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderShareTab = () => {
    const expiryLabel = { '7d': '7 days', '30d': '30 days', never: 'No expiry' } as const;
    return (
      <div className="p-5 space-y-5">
        {/* Share link */}
        <div>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Shareable Link
          </p>
          <div className="flex gap-2 mb-3">
            {(['7d', '30d', 'never'] as const).map((opt) => (
              <button
                key={opt}
                onClick={() => setShareExpiry(opt)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  shareExpiry === opt
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {expiryLabel[opt]}
              </button>
            ))}
          </div>
          {shareUrl ? (
            <div className="space-y-2">
              <div className="flex">
                <input
                  readOnly
                  value={shareUrl}
                  className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-l-lg text-slate-600 font-mono"
                />
                <button
                  onClick={handleCopy}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-l-0 border-slate-200 rounded-r-lg transition-colors ${
                    copyState === 'copied'
                      ? 'bg-green-500 text-white border-green-500'
                      : 'bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {copyState === 'copied' ? <><Check size={11} /> Copied!</> : <><Copy size={11} /> Copy</>}
                </button>
              </div>
              <div className="flex items-center">
                <span className="text-[11px] text-slate-400">
                  Expires: {shareExpiry === 'never' ? 'Never' : expiryLabel[shareExpiry]}
                </span>
                <button
                  onClick={handleGenerateLink}
                  className="ml-auto text-[11px] text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Regenerate
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={handleGenerateLink}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-sm font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Plus size={14} /> Generate Share Link
            </button>
          )}
        </div>

        {/* QR code */}
        {shareToken && (
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
              QR Code
            </p>
            <div className="flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4">
              <QRCode seed={shareToken} />
              <div className="flex-1">
                <p className="text-sm font-semibold text-slate-700 mb-1">Scan to open</p>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Anyone with this code can view a read-only snapshot of your exported data.
                </p>
                <div className="mt-3 space-y-1.5">
                  {[
                    'Read-only access',
                    'No account required',
                    `Expires in ${expiryLabel[shareExpiry]}`,
                  ].map((line) => (
                    <div key={line} className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Check size={11} className="text-green-500 shrink-0" /> {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Share via */}
        <div>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Share Via
          </p>
          <div className="grid grid-cols-4 gap-2">
            {[
              { icon: '📧', label: 'Email' },
              { icon: '💬', label: 'Message' },
              { icon: '📌', label: 'Slack' },
              { icon: '🔗', label: 'More' },
            ].map((method) => (
              <button
                key={method.label}
                disabled={!shareUrl}
                className="flex flex-col items-center gap-1.5 p-3 rounded-xl border border-slate-200 bg-white hover:border-indigo-200 hover:bg-indigo-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span className="text-xl">{method.icon}</span>
                <span className="text-[10px] text-slate-500">{method.label}</span>
              </button>
            ))}
          </div>
          {!shareUrl && (
            <p className="text-[11px] text-slate-400 text-center mt-2">
              Generate a link first to enable sharing
            </p>
          )}
        </div>
      </div>
    );
  };

  // ── Main render ───────────────────────────────────────────────────────────

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="flex-1 bg-slate-900/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="w-full max-w-[480px] bg-white shadow-2xl flex flex-col h-full border-l border-slate-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-indigo-700/20 bg-gradient-to-r from-indigo-600 to-violet-600 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Cloud size={17} className="text-white" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Export & Share Hub</h2>
                <p className="text-xs text-indigo-200 mt-0.5">
                  {connectedCount > 0
                    ? `${connectedCount} service${connectedCount > 1 ? 's' : ''} connected · ${
                        schedule.enabled ? 'Auto-backup on' : 'Scheduling off'
                      }`
                    : 'Templates · Integrations · Scheduling · Sharing'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/20 transition-colors"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Tab nav */}
        <div className="flex border-b border-slate-100 bg-slate-50 shrink-0 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative flex-1 flex flex-col items-center gap-0.5 px-2 py-2.5 text-[10px] font-medium transition-colors min-w-[72px] ${
                tab === t.id
                  ? 'text-indigo-600 border-b-2 border-indigo-600 bg-white'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <span className="text-base leading-none">{t.emoji}</span>
              {t.label}
              {t.id === 'history' && history.length > 0 && (
                <span className="absolute top-1.5 right-3 bg-indigo-600 text-white text-[9px] rounded-full min-w-[14px] h-[14px] flex items-center justify-center px-0.5">
                  {history.length > 9 ? '9+' : history.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'templates' && renderTemplatesTab()}
          {tab === 'integrations' && renderIntegrationsTab()}
          {tab === 'schedule' && renderScheduleTab()}
          {tab === 'history' && renderHistoryTab()}
          {tab === 'share' && renderShareTab()}
        </div>

        {/* Footer status bar */}
        <div className="shrink-0 px-5 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {CLOUD_SERVICES.map((svc) => (
              <span
                key={svc.id}
                title={`${svc.name}: ${connections[svc.id].connected ? 'Connected' : 'Not connected'}`}
                className={`text-sm ${connections[svc.id].connected ? 'opacity-100' : 'opacity-25'}`}
              >
                {svc.icon}
              </span>
            ))}
          </div>
          <span className="text-[11px] text-slate-400">
            {connectedCount > 0
              ? `${connectedCount}/3 connected`
              : 'No services connected'}
          </span>
          {schedule.enabled && (
            <>
              <span className="text-slate-300">·</span>
              <span className="text-[11px] text-indigo-500 font-medium flex items-center gap-1">
                <Clock size={10} /> Auto-backup {schedule.frequency}
              </span>
            </>
          )}
          <Share2 size={12} className="ml-auto text-slate-300" />
        </div>
      </div>
    </div>
  );
}
