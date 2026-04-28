export type CloudService = 'google-sheets' | 'dropbox' | 'onedrive';

export interface ExportRecord {
  id: string;
  timestamp: string;
  templateName: string;
  format: string;
  recordCount: number;
  destination: string;
  sizeKb: number;
}

export interface ServiceConnection {
  connected: boolean;
  accountEmail?: string;
  lastSync?: string;
}

export type CloudConnections = Record<CloudService, ServiceConnection>;

export interface ScheduleConfig {
  enabled: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  time: string;
  destination: 'email' | CloudService;
  templateId: string;
}

const HISTORY_KEY = 'xp-export-history-v3';
const CONNECTIONS_KEY = 'xp-cloud-connections-v3';
const SCHEDULE_KEY = 'xp-export-schedule-v3';

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const DEFAULT_CONNECTIONS: CloudConnections = {
  'google-sheets': { connected: false },
  dropbox: { connected: false },
  onedrive: { connected: false },
};

const DEFAULT_SCHEDULE: ScheduleConfig = {
  enabled: false,
  frequency: 'weekly',
  time: '09:00',
  destination: 'email',
  templateId: 'full-backup',
};

export const loadHistory = (): ExportRecord[] =>
  safeRead<ExportRecord[]>(HISTORY_KEY, []);

export const loadConnections = (): CloudConnections => ({
  ...DEFAULT_CONNECTIONS,
  ...safeRead<Partial<CloudConnections>>(CONNECTIONS_KEY, {}),
});

export const loadSchedule = (): ScheduleConfig => ({
  ...DEFAULT_SCHEDULE,
  ...safeRead<Partial<ScheduleConfig>>(SCHEDULE_KEY, {}),
});

export function addToHistory(entry: Omit<ExportRecord, 'id' | 'timestamp'>): void {
  const record: ExportRecord = {
    ...entry,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    timestamp: new Date().toISOString(),
  };
  const updated = [record, ...loadHistory()].slice(0, 20);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
}

export function saveConnections(c: CloudConnections): void {
  localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(c));
}

export function saveSchedule(s: ScheduleConfig): void {
  localStorage.setItem(SCHEDULE_KEY, JSON.stringify(s));
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}

export function generateShareToken(): string {
  return Array.from({ length: 3 }, () =>
    Math.random().toString(36).toUpperCase().slice(2, 6)
  ).join('-');
}

export function nextRunLabel(s: ScheduleConfig): string {
  const now = new Date();
  const [h, m] = s.time.split(':').map(Number);
  const next = new Date(now);
  next.setHours(h, m, 0, 0);
  if (next <= now) {
    if (s.frequency === 'daily') next.setDate(next.getDate() + 1);
    else if (s.frequency === 'weekly') next.setDate(next.getDate() + 7);
    else next.setMonth(next.getMonth() + 1);
  }
  return (
    next.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) +
    ' at ' +
    next.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  );
}

export function estimateSizeKb(records: number, format: string): number {
  const bytesPerRecord = format === 'json' ? 280 : format === 'csv' ? 90 : 450;
  return Math.max(1, Math.round((records * bytesPerRecord) / 1024 * 10) / 10);
}
