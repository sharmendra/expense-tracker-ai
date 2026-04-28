import { Expense } from '@/types/expense';
import { formatDate, formatCurrency } from './utils';

export type ExportFormat = 'csv' | 'json' | 'pdf';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToCSV(expenses: Expense[], filename = 'expenses'): void {
  if (expenses.length === 0) return;
  const headers = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    formatDate(e.date),
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  triggerDownload(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${filename}.csv`);
}

export function exportToJSON(expenses: Expense[], filename = 'expenses'): void {
  if (expenses.length === 0) return;
  const payload = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    totalAmount: parseFloat(expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)),
    expenses: expenses.map(({ date, category, amount, description }) => ({
      date,
      category,
      amount,
      description,
    })),
  };
  triggerDownload(
    new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }),
    `${filename}.json`
  );
}

export function exportToPDF(expenses: Expense[], filename = 'expenses'): void {
  if (expenses.length === 0) return;
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const rows = expenses
    .map(
      (e) => `
    <tr>
      <td>${formatDate(e.date)}</td>
      <td>${e.category}</td>
      <td class="amt">${formatCurrency(e.amount)}</td>
      <td>${e.description}</td>
    </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${filename}</title>
  <style>
    *,*::before,*::after{box-sizing:border-box}
    body{font-family:system-ui,-apple-system,sans-serif;padding:40px;color:#1e293b;max-width:900px;margin:0 auto}
    h1{font-size:22px;font-weight:700;margin:0 0 4px}
    .sub{font-size:13px;color:#64748b;margin-bottom:32px}
    table{width:100%;border-collapse:collapse;font-size:13px}
    thead th{background:#f8fafc;padding:10px 14px;text-align:left;font-weight:600;border-bottom:2px solid #e2e8f0;color:#475569;font-size:11px;text-transform:uppercase;letter-spacing:.5px}
    tbody td{padding:9px 14px;border-bottom:1px solid #f1f5f9}
    tbody tr:last-child td{border-bottom:none}
    .amt{text-align:right;font-variant-numeric:tabular-nums}
    tfoot td{padding:12px 14px;font-weight:700;border-top:2px solid #e2e8f0;background:#f8fafc}
    @media print{body{padding:0}@page{margin:1.5cm}}
  </style>
</head>
<body>
  <h1>Expense Report</h1>
  <p class="sub">Exported ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })} &nbsp;&middot;&nbsp; ${expenses.length} records</p>
  <table>
    <thead>
      <tr><th>Date</th><th>Category</th><th style="text-align:right">Amount</th><th>Description</th></tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr>
        <td colspan="2">Total (${expenses.length} records)</td>
        <td class="amt">${formatCurrency(total)}</td>
        <td></td>
      </tr>
    </tfoot>
  </table>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (win) {
    win.addEventListener('load', () => win.print());
  }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
