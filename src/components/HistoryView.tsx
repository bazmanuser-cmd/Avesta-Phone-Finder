import React, { useMemo, useState } from 'react';
import {
  History,
  Search,
  Trash2,
  ArrowUpLeft,
  FileDown,
  Radar,
  Loader2,
} from 'lucide-react';
import { SavedReport } from '../types/avesta';
import { formatDateFa, formatNumberFa, sortSearchResults } from '../utils/formatters';
import { downloadHtmlReport } from '../utils/exportReport';

interface HistoryViewProps {
  reports: SavedReport[];
  loading: boolean;
  onOpenReport: (report: SavedReport) => void;
  onDeleteReport: (reportId: string) => Promise<void>;
  onGoToScanner: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  reports,
  loading,
  onOpenReport,
  onDeleteReport,
  onGoToScanner,
}) => {
  const [filterText, setFilterText] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredReports = useMemo(() => {
    const term = filterText.trim().toLowerCase();
    if (!term) return reports;
    return reports.filter(
      (r) =>
        r.query.toLowerCase().includes(term) ||
        (r.category || '').toLowerCase().includes(term) ||
        r.summary.toLowerCase().includes(term)
    );
  }, [reports, filterText]);

  const handleConfirmDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await onDeleteReport(id);
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">
            آرشیو ابری گزارش‌ها
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            تاریخچه گزارش‌های جست‌وجو
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            تمامی جست‌وجوها و شماره‌های استخراج‌شده در حساب کاربری شما ذخیره می‌شوند.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="جست‌وجو در عنوان یا دسته‌بندی..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-10 pl-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
        </div>
      </section>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((k) => (
            <div
              key={k}
              className="h-28 rounded-2xl bg-slate-200/70 dark:bg-slate-800/60 animate-pulse"
            />
          ))}
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-slate-200/70 dark:bg-slate-800 flex items-center justify-center text-slate-500">
            <History className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">
              {reports.length === 0
                ? 'آرشیو گزارش‌های شما خالی است'
                : 'گزارشی با این فیلتر پیدا نشد'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {reports.length === 0
                ? 'برای ثبت اولین گزارش، یک محصول را در اسکنر جست‌وجو کنید.'
                : 'عبارت فیلتر را تغییر دهید.'}
            </p>
          </div>
          {reports.length === 0 && (
            <button
              type="button"
              onClick={onGoToScanner}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 px-5 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <Radar className="h-4 w-4" />
              <span>شروع اولین جست‌وجو</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => {
            const isConfirming = confirmDeleteId === report.id;
            const isDeleting = deletingId === report.id;
            return (
              <article
                key={report.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>{formatDateFa(report.createdAtMs)}</span>
                    {report.category && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{report.category}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span>{formatNumberFa(report.totalResults)} آگهی</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-amber-700 dark:text-amber-400">
                      {formatNumberFa(report.phonesCount)} شماره تماس
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900 dark:text-white truncate">
                    {report.query}
                  </h2>

                  {report.summary && (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {report.summary}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenReport(report)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>مشاهده گزارش</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      downloadHtmlReport(
                        {
                          query: report.query,
                          category: report.category,
                          summary: report.summary,
                          createdAtMs: report.createdAtMs,
                          platformsScanned: report.platformsScanned,
                          phonesCount: report.phonesCount,
                        },
                        sortSearchResults(report.results, 'price_asc')
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    <span>HTML</span>
                  </button>

                  {!isConfirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(report.id)}
                      aria-label={`حذف گزارش ${report.query}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isDeleting}
                        onClick={() => handleConfirmDelete(report.id)}
                        className="inline-flex items-center gap-1 rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <span>تأیید حذف</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer whitespace-nowrap"
                      >
                        انصراف
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
