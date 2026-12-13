import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Radar,
  ArrowUpDown,
  FileDown,
  Printer,
  Filter,
  Loader2,
  AlertCircle,
  Globe,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import {
  GroundingReference,
  SavedReport,
  SortMode,
  TARGET_PLATFORMS,
} from '../types/avesta';
import { formatDateFa, formatNumberFa, sortSearchResults } from '../utils/formatters';
import { downloadHtmlReport } from '../utils/exportReport';
import { ResultCard } from './ResultCard';

interface ScannerViewProps {
  activeReport: SavedReport | null;
  groundingRefs: GroundingReference[];
  searching: boolean;
  searchError: string | null;
  onRunSearch: (query: string, category: string) => Promise<void>;
  onPrintReport: (report: SavedReport, sortedItems: SavedReport['results']) => void;
  onGoToSettings: () => void;
  hasAnyKey: boolean;
}

const QUICK_CATEGORIES = [
  'ماشین‌آلات سنگین و راهسازی',
  'قطعات هیدرولیک و موتور',
  'تجهیزات کارگاهی و صنعتی',
  'خودرو سنگین و کار',
  'ابزار و لوازم عمومی',
];

const SUGGESTED_QUERIES = ['لودر', 'بیل مکانیکی', 'پمپ هیدرولیک لودر', 'موتور دیزل صنعتی'];

export const ScannerView: React.FC<ScannerViewProps> = ({
  activeReport,
  groundingRefs,
  searching,
  searchError,
  onRunSearch,
  onPrintReport,
  onGoToSettings,
  hasAnyKey,
}) => {
  const [queryInput, setQueryInput] = useState(activeReport?.query || '');
  const [categoryInput, setCategoryInput] = useState(activeReport?.category || '');
  const [sortMode, setSortMode] = useState<SortMode>('price_asc');
  const [resultFilter, setResultFilter] = useState('');

  useEffect(() => {
    if (activeReport) {
      setQueryInput(activeReport.query);
      setCategoryInput(activeReport.category || '');
      setResultFilter('');
    }
  }, [activeReport?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim() || searching) return;
    setResultFilter('');
    await onRunSearch(queryInput.trim(), categoryInput.trim());
  };

  const filteredAndSorted = useMemo(() => {
    if (!activeReport) return [];
    const term = resultFilter.trim().toLowerCase();
    const filtered = term
      ? activeReport.results.filter(
          (item) =>
            item.title.toLowerCase().includes(term) ||
            item.city.toLowerCase().includes(term) ||
            item.sellerName.toLowerCase().includes(term) ||
            item.sourceName.toLowerCase().includes(term) ||
            item.specsSummary.toLowerCase().includes(term)
        )
      : activeReport.results;
    return sortSearchResults(filtered, sortMode);
  }, [activeReport, resultFilter, sortMode]);

  const handleDownloadHtml = () => {
    if (!activeReport) return;
    downloadHtmlReport(
      {
        query: activeReport.query,
        category: activeReport.category,
        summary: activeReport.summary,
        createdAtMs: activeReport.createdAtMs,
        platformsScanned: activeReport.platformsScanned,
        phonesCount: activeReport.phonesCount,
      },
      filteredAndSorted
    );
  };

  const handlePrintPdf = () => {
    if (!activeReport) return;
    onPrintReport(activeReport, filteredAndSorted);
  };

  return (
    <div className="space-y-8">
      {/* Search Console */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6 sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1.5">
            اسکنر عمیق وب و مراجع نیازمندی‌ها
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white [text-wrap:balance]">
            جست‌وجوی محصول و استخراج شماره تماس فروشندگان
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            نام دستگاه، قطعه یا محصول را وارد کنید تا کل اینترنت و ۲۰ مرجع تخصصی ایران به‌صورت هم‌زمان بررسی شوند.
          </p>
        </div>

        {!hasAnyKey && (
          <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/40 p-4 text-xs text-amber-900 dark:text-amber-200">
            <span>
              برای اجرای جست‌وجوی هوشمند، کلید API جمنای در سرور تنظیم نشده و کلید شخصی نیز ثبت نکرده‌اید.
            </span>
            <button
              type="button"
              onClick={onGoToSettings}
              className="rounded-lg bg-amber-600 hover:bg-amber-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              تنظیم کلید API
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 relative">
              <Search className="h-4.5 w-4.5 text-slate-400 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="مثلاً: لودر کوماتسو، بیل مکانیکی، پمپ هیدرولیک لودر..."
                maxLength={200}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-11 pl-4 py-3.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
              />
            </div>

            <div className="lg:col-span-3">
              <select
                value={categoryInput}
                onChange={(e) => setCategoryInput(e.target.value)}
                aria-label="دسته‌بندی محصول"
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3.5 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
              >
                <option value="">همه دسته‌بندی‌ها</option>
                {QUICK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <button
                type="submit"
                disabled={searching || !queryInput.trim()}
                className="w-full h-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-55 px-5 py-3 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
              >
                {searching ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>در حال اسکن...</span>
                  </>
                ) : (
                  <>
                    <Radar className="h-4 w-4" />
                    <span>جست‌وجوی عمیق</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>نمونه جست‌وجو:</span>
            {SUGGESTED_QUERIES.map((sq, idx) => (
              <React.Fragment key={sq}>
                {idx > 0 && <span aria-hidden="true">·</span>}
                <button
                  type="button"
                  onClick={() => setQueryInput(sq)}
                  className="text-slate-700 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 underline-offset-4 hover:underline cursor-pointer"
                >
                  {sq}
                </button>
              </React.Fragment>
            ))}
          </div>
        </form>

        {searchError && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs sm:text-sm text-rose-700 dark:text-rose-300"
          >
            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <span>{searchError}</span>
          </div>
        )}
      </section>

      {/* Active Scan Progress State */}
      {searching && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-8 text-center space-y-4">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <div className="space-y-1.5 max-w-lg mx-auto">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              در حال پویش عمیق اینترنت و ۲۰ مرجع تخصصی ایران...
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              موتور جست‌وجوی جمنای در حال بررسی شیپور، باما، ایستگاه، باسلام، ایمالز، ایران‌تجارت، مرجع صنعت و سایر منابع برای استخراج شماره‌های تماس صریح و قیمت‌های واقعی است.
            </p>
          </div>
          <div className="max-w-2xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 text-[11px] text-slate-500 dark:text-slate-400">
            {TARGET_PLATFORMS.slice(0, 8).map((p) => (
              <div
                key={p.id}
                className="rounded-lg bg-slate-100 dark:bg-slate-900/80 px-2.5 py-1.5 truncate"
              >
                {p.name}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Report Results Section */}
      {!searching && activeReport && (
        <section className="space-y-6">
          {/* Report Top Header & Export Toolbar */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>گزارش آماده است</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateFa(activeReport.createdAtMs)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatNumberFa(activeReport.platformsScanned)} مرجع بررسی‌شده
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                  نتایج برای: {activeReport.query}
                </h2>
              </div>

              {/* Export Actions */}
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  disabled={filteredAndSorted.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <FileDown className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <span>دانلود گزارش HTML</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintPdf}
                  disabled={filteredAndSorted.length === 0}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 dark:bg-amber-600 hover:bg-slate-800 dark:hover:bg-amber-700 disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Printer className="h-4 w-4" />
                  <span>دانلود / چاپ گزارش PDF</span>
                </button>
              </div>
            </div>

            {activeReport.summary && (
              <div className="rounded-xl bg-slate-100/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800 p-4 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeReport.summary}
              </div>
            )}

            {/* Filter & Sort Controls */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                <span>
                  <strong className="text-slate-900 dark:text-white font-bold">
                    {formatNumberFa(filteredAndSorted.length)}
                  </strong>{' '}
                  نتیجه دارای شماره تماس
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  <strong className="text-amber-700 dark:text-amber-400 font-bold">
                    {formatNumberFa(activeReport.phonesCount)}
                  </strong>{' '}
                  شماره استخراج‌شده
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative">
                  <Filter className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={resultFilter}
                    onChange={(e) => setResultFilter(e.target.value)}
                    placeholder="فیلتر شهر، منبع یا نام..."
                    className="w-full sm:w-52 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-9 pl-3 py-2 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  />
                </div>

                <div className="relative flex items-center">
                  <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 absolute right-3 pointer-events-none" />
                  <select
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    aria-label="مرتب‌سازی نتایج"
                    className="w-full sm:w-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-9 pl-4 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                  >
                    <option value="price_asc">کمترین قیمت به بیشترین قیمت</option>
                    <option value="price_desc">بیشترین قیمت به کمترین قیمت</option>
                    <option value="newest">جدیدترین نتایج</option>
                    <option value="source">بر اساس منبع (وب‌سایت)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Results Cards Grid */}
          {filteredAndSorted.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                آگهی منطبق با فیلتر فعلی یافت نشد.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                عبارت فیلتر را پاک کنید یا نام محصول را دقیق‌تر جست‌وجو نمایید.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredAndSorted.map((item) => (
                <ResultCard key={item.id} item={item} />
              ))}
            </div>
          )}

          {/* Raw Grounding References */}
          {groundingRefs.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white mb-3">
                <Globe className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                <span>منابع و پیوندهای بررسی‌شده در جست‌وجوی گوگل</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {groundingRefs.map((ref, idx) => (
                  <a
                    key={`${ref.uri}_${idx}`}
                    href={ref.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 hover:border-amber-500/40 px-3.5 py-2.5 text-xs text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    <span className="truncate">{ref.title}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
