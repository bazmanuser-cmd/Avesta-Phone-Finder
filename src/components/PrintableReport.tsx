import React from 'react';
import { SearchResultItem } from '../types/avesta';
import { formatDateFa, formatNumberFa, formatPhoneDisplay } from '../utils/formatters';
import { ExportReportMetadata } from '../utils/exportReport';

interface PrintableReportProps {
  meta: ExportReportMetadata | null;
  results: SearchResultItem[];
}

export const PrintableReport: React.FC<PrintableReportProps> = ({ meta, results }) => {
  if (!meta) return null;

  return (
    <div id="print-report-root" dir="rtl" className="print-only text-slate-900 bg-white">
      <div className="border-b border-slate-300 pb-4 mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold text-amber-700 mb-1">
            شماره یاب اَوِستا | Avesta Phone Finder
          </p>
          <h1 className="text-xl font-extrabold text-slate-900 mb-1">
            گزارش نتایج جست‌وجو: {meta.query}
          </h1>
          <p className="text-xs text-slate-600">
            تاریخ گزارش: {formatDateFa(meta.createdAtMs)}
            {meta.category ? ` · دسته‌بندی: ${meta.category}` : ''}
          </p>
        </div>

        <div className="flex gap-5 text-xs bg-slate-100 rounded-lg px-4 py-2.5 border border-slate-200">
          <div>
            <span className="text-slate-500 block">آگهی‌ها</span>
            <strong className="text-base tabular-nums">{formatNumberFa(results.length)}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">شماره‌های تماس</span>
            <strong className="text-base tabular-nums">{formatNumberFa(meta.phonesCount)}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">مراجع تخصصی</span>
            <strong className="text-base tabular-nums">{formatNumberFa(meta.platformsScanned)}</strong>
          </div>
        </div>
      </div>

      {meta.summary && (
        <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950 leading-relaxed">
          {meta.summary}
        </div>
      )}

      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="bg-slate-100 border-b-2 border-slate-300">
            <th className="py-2 px-2 text-right font-bold">#</th>
            <th className="py-2 px-2 text-right font-bold">عنوان آگهی و مشخصات</th>
            <th className="py-2 px-2 text-right font-bold">فروشنده و شهر</th>
            <th className="py-2 px-2 text-right font-bold">قیمت</th>
            <th className="py-2 px-2 text-right font-bold">شماره تماس</th>
            <th className="py-2 px-2 text-right font-bold">منبع</th>
          </tr>
        </thead>
        <tbody>
          {results.map((item, idx) => (
            <tr
              key={item.id}
              className="border-b border-slate-200 print-break-inside-avoid"
            >
              <td className="py-2.5 px-2 align-top tabular-nums font-semibold">
                {formatNumberFa(idx + 1)}
              </td>
              <td className="py-2.5 px-2 align-top">
                <div className="font-bold text-slate-900 mb-0.5">{item.title}</div>
                <div className="text-[11px] text-slate-600">{item.specsSummary}</div>
              </td>
              <td className="py-2.5 px-2 align-top whitespace-nowrap">
                <div className="font-medium">{item.sellerName}</div>
                <div className="text-[11px] text-slate-500">
                  {item.city} · {item.availability}
                </div>
              </td>
              <td className="py-2.5 px-2 align-top font-bold whitespace-nowrap">
                {item.priceText}
              </td>
              <td className="py-2.5 px-2 align-top font-mono-nums" dir="ltr">
                {item.phoneNumbers.map((p) => formatPhoneDisplay(p)).join(' / ')}
              </td>
              <td className="py-2.5 px-2 align-top">
                <div className="font-medium">{item.sourceName}</div>
                <div className="text-[10px] text-slate-500 break-all">{item.sourceDomain}</div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
