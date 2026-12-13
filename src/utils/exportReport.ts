import { SearchResultItem } from '../types/avesta';
import { formatDateFa, formatNumberFa, formatPhoneDisplay } from './formatters';

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpUrl(raw: string | null | undefined): string {
  if (!raw) return '#';
  try {
    const u = new URL(raw);
    if (u.protocol === 'http:' || u.protocol === 'https:') {
      return u.toString();
    }
  } catch {
    return '#';
  }
  return '#';
}

export interface ExportReportMetadata {
  query: string;
  category?: string;
  summary: string;
  createdAtMs: number;
  platformsScanned: number;
  phonesCount: number;
}

export function downloadHtmlReport(
  meta: ExportReportMetadata,
  results: SearchResultItem[]
): void {
  const rowsHtml = results
    .map((item, index) => {
      const phonesHtml = item.phoneNumbers
        .map((p) => {
          const clean = p.replace(/[^\d+]/g, '');
          return `<a class="phone-link" href="tel:${escapeHtml(clean)}">${escapeHtml(formatPhoneDisplay(clean))}</a>`;
        })
        .join(' ');

      const thumbHtml =
        item.imageUrl && safeHttpUrl(item.imageUrl) !== '#'
          ? `<img src="${escapeHtml(safeHttpUrl(item.imageUrl))}" alt="${escapeHtml(item.title)}" class="thumb" referrerpolicy="no-referrer" />`
          : `<div class="thumb-fallback">بدون تصویر</div>`;

      const sourceHref = safeHttpUrl(item.sourceUrl);

      return `
        <tr>
          <td class="num-col">${escapeHtml(formatNumberFa(index + 1))}</td>
          <td>${thumbHtml}</td>
          <td>
            <div class="item-title">${escapeHtml(item.title)}</div>
            <div class="item-meta">${escapeHtml(item.sellerName)} · ${escapeHtml(item.city)} · ${escapeHtml(item.availability)}</div>
            <div class="item-specs">${escapeHtml(item.specsSummary)}</div>
          </td>
          <td class="price-col">${escapeHtml(item.priceText)}</td>
          <td class="phones-col">${phonesHtml || '—'}</td>
          <td>
            <div class="source-name">${escapeHtml(item.sourceName)}</div>
            ${
              sourceHref !== '#'
                ? `<a class="source-link" href="${escapeHtml(sourceHref)}" target="_blank" rel="noopener noreferrer">مشاهده آگهی</a>`
                : ''
            }
          </td>
        </tr>
      `;
    })
    .join('\n');

  const htmlContent = `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>گزارش شماره یاب اَوِستا — ${escapeHtml(meta.query)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 20px;
      font-family: 'Vazirmatn', Tahoma, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      line-height: 1.6;
    }
    .container {
      max-width: 1120px;
      margin: 0 auto;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 28px;
    }
    .header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 20px;
      margin-bottom: 20px;
    }
    .brand { font-size: 13px; font-weight: 600; color: #b45309; margin-bottom: 6px; }
    h1 { margin: 0 0 6px 0; font-size: 22px; color: #0f172a; }
    .meta { font-size: 13px; color: #475569; }
    .stats {
      display: flex;
      gap: 20px;
      background: #f1f5f9;
      padding: 12px 18px;
      border-radius: 12px;
      font-size: 13px;
    }
    .stats strong { display: block; font-size: 18px; color: #0f172a; }
    .summary {
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 12px;
      padding: 14px 18px;
      font-size: 14px;
      color: #78350f;
      margin-bottom: 24px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th {
      background: #f1f5f9;
      color: #334155;
      text-align: right;
      padding: 12px 10px;
      border-bottom: 2px solid #cbd5e1;
      font-weight: 600;
    }
    td {
      padding: 14px 10px;
      border-bottom: 1px solid #e2e8f0;
      vertical-align: top;
    }
    .num-col { width: 42px; text-align: center; font-weight: 600; color: #64748b; }
    .thumb {
      width: 72px;
      height: 54px;
      object-fit: cover;
      border-radius: 8px;
      border: 1px solid #e2e8f0;
    }
    .thumb-fallback {
      width: 72px;
      height: 54px;
      border-radius: 8px;
      background: #f1f5f9;
      color: #64748b;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
    }
    .item-title { font-weight: 700; color: #0f172a; margin-bottom: 4px; }
    .item-meta { font-size: 12px; color: #475569; margin-bottom: 4px; }
    .item-specs { font-size: 12px; color: #64748b; }
    .price-col { font-weight: 700; color: #0f172a; white-space: nowrap; }
    .phones-col { white-space: nowrap; }
    .phone-link {
      display: inline-block;
      direction: ltr;
      font-family: monospace;
      font-size: 13px;
      font-weight: 700;
      color: #b45309;
      text-decoration: none;
      background: #fef3c7;
      padding: 4px 8px;
      border-radius: 6px;
      margin: 2px 0;
    }
    .source-name { font-weight: 600; color: #334155; margin-bottom: 4px; }
    .source-link { color: #2563eb; text-decoration: none; font-size: 12px; }
    .footer {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid #e2e8f0;
      font-size: 12px;
      color: #64748b;
      display: flex;
      justify-content: space-between;
    }
    @media (max-width: 768px) {
      table, thead, tbody, th, td, tr { display: block; }
      thead { display: none; }
      tr { border: 1px solid #e2e8f0; border-radius: 10px; margin-bottom: 14px; padding: 10px; }
      td { border: none; padding: 6px 4px; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <div class="brand">شماره یاب اَوِستا | Avesta Phone Finder</div>
        <h1>گزارش جست‌وجو: ${escapeHtml(meta.query)}</h1>
        <div class="meta">تاریخ تولید: ${escapeHtml(formatDateFa(meta.createdAtMs))}${meta.category ? ` · دسته‌بندی: ${escapeHtml(meta.category)}` : ''}</div>
      </div>
      <div class="stats">
        <div><span>تعداد آگهی</span><strong>${escapeHtml(formatNumberFa(results.length))}</strong></div>
        <div><span>شماره تماس</span><strong>${escapeHtml(formatNumberFa(meta.phonesCount))}</strong></div>
        <div><span>مراجع بررسی‌شده</span><strong>${escapeHtml(formatNumberFa(meta.platformsScanned))}</strong></div>
      </div>
    </div>

    ${meta.summary ? `<div class="summary">${escapeHtml(meta.summary)}</div>` : ''}

    <table>
      <thead>
        <tr>
          <th>ردیف</th>
          <th>تصویر</th>
          <th>عنوان و مشخصات</th>
          <th>قیمت</th>
          <th>شماره تماس</th>
          <th>منبع</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>

    <div class="footer">
      <span>تولید شده توسط سامانه هوشمند شماره یاب اَوِستا</span>
      <span>حفظ اصالت اطلاعات بر عهده آگهی‌دهنده در منبع اصلی است.</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeSlug = meta.query
    .trim()
    .replace(/[^\w\u0600-\u06FF]+/g, '-')
    .slice(0, 40) || 'report';
  link.href = url;
  link.download = `avesta-${safeSlug}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
