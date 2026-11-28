import { getPlatformIdentity } from './identitySyncService';
﻿function escapeCsvCell(val) {
  const s = String(val ?? '').replace(/\r?\n/g, ' ');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

export function exportToExcelCsv(filename, headers = [], rows = []) {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const r of rows) {
    lines.push(r.map(escapeCsvCell).join(','));
  }
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportToPdfReport({ title = 'تقرير المنصة', subtitle = '', headers = [], rows = [], summaryCards = [] }) {
  const __id = getPlatformIdentity();
  subtitle = `${__id.name} (${__id.email}) — ${subtitle || ""}`;
  const w = window.open('', '_blank', 'width=1024,height=760');
  if (!w) {
    alert('يرجى السماح بفتح النوافذ المنبثقة (Pop-ups) لتصدير تقرير PDF.');
    return;
  }

  const cardsHtml = summaryCards.length
    ? `<div class="summary">${summaryCards
        .map((c) => `<div class="scard"><div class="slbl">${escapeHtml(c.label)}</div><div class="sval">${escapeHtml(c.value)}</div></div>`)
        .join('')}</div>`
    : '';

  const tableHead = `<tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>`;
  const tableBody = rows
    .map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`)
    .join('');

  w.document.write(`<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { font-family: 'Segoe UI', Tahoma, Arial, sans-serif; padding: 24px; color: #0F172A; }
    h1 { margin: 0 0 6px; font-size: 22px; color: #0D4C8F; }
    .sub { color: #475569; font-size: 13px; margin-bottom: 18px; }
    .summary { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 18px; }
    .scard { border: 1px solid #CBD5E1; border-top: 3px solid #F5A623; border-radius: 10px; padding: 10px 14px; min-width: 150px; }
    .slbl { font-size: 12px; color: #475569; }
    .sval { font-size: 18px; font-weight: 800; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th, td { border: 1px solid #CBD5E1; padding: 8px 10px; text-align: right; }
    th { background: #0D4C8F; color: #FFFFFF; font-weight: 700; }
    tr:nth-child(even) { background: #F8FAFC; }
    @media print { .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="no-print" style="margin-bottom:14px;text-align:left;">
    <button onclick="window.print()" style="padding:8px 16px;background:#0D4C8F;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">🖨️ حفظ كـ PDF / طباعة</button>
  </div>
  <h1>${escapeHtml(title)}</h1>
  <div class="sub">${escapeHtml(subtitle)} — تاريخ التصدير: ${new Date().toLocaleString('ar-EG')}</div>
  ${cardsHtml}
  <table><thead>${tableHead}</thead><tbody>${tableBody}</tbody></table>
  <script>setTimeout(function(){ window.print(); }, 350);</script>
</body>
</html>`);
  w.document.close();
}
