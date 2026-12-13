import React from 'react';
import {
  Radar,
  PhoneCall,
  FileSearch,
  KeyRound,
  ArrowUpLeft,
  Clock,
  Globe,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  NavTab,
  SavedReport,
  TARGET_PLATFORMS,
  UserProfile,
} from '../types/avesta';
import { formatDateFa, formatNumberFa } from '../utils/formatters';

interface DashboardViewProps {
  profile: UserProfile | null;
  reports: SavedReport[];
  reportsLoading: boolean;
  hasPersonalKey: boolean;
  hasServerKey: boolean;
  onNavigate: (tab: NavTab) => void;
  onOpenReport: (report: SavedReport) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  reports,
  reportsLoading,
  hasPersonalKey,
  hasServerKey,
  onNavigate,
  onOpenReport,
}) => {
  const apiReady = hasPersonalKey || hasServerKey;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
            پیشخوان مدیریت و پایش
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white [text-wrap:balance]">
            خوش آمدید، {profile?.displayName || 'کاربر گرامی'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            سامانه شماره یاب اَوِستا آماده پویش هم‌زمان ۲۰ مرجع تخصصی ایران و کل وب برای استخراج شماره تماس صریح و قیمت فروشندگان است.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 px-6 py-3.5 text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
        >
          <Radar className="h-4.5 w-4.5" />
          <span>شروع جست‌وجوی جدید</span>
        </button>
      </section>

      {/* KPI Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span>جست‌وجوهای انجام‌شده</span>
            <FileSearch className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {formatNumberFa(profile?.totalSearches ?? reports.length)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            پویش عمیق وب و مراجع
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span>شماره‌های استخراج‌شده</span>
            <PhoneCall className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {formatNumberFa(profile?.totalPhonesFound ?? 0)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            شماره موبایل و ثابت مستقیم
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-5">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span>گزارش‌های ذخیره‌شده</span>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
            {formatNumberFa(reports.length)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            قابل مشاهده و دریافت خروجی
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-3">
            <span>وضعیت اتصال API Key</span>
            <KeyRound className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="flex items-center gap-2">
            {apiReady ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {hasPersonalKey ? 'کلید شخصی فعال' : 'متصل به کلید سرور'}
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span className="text-sm font-bold text-amber-700 dark:text-amber-400">
                  کلید شخصی تنظیم نشده
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="mt-2 text-right text-xs font-medium text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
          >
            مدیریت و تست کلید در تنظیمات
          </button>
        </div>
      </section>

      {/* Main Split: Recent Reports + 20 Platforms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Recent Reports */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              آخرین گزارش‌های استخراج‌شده
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer whitespace-nowrap"
            >
              مشاهده همه گزارش‌ها
            </button>
          </div>

          {reportsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((k) => (
                <div
                  key={k}
                  className="h-16 rounded-xl bg-slate-200/70 dark:bg-slate-800/60 animate-pulse"
                />
              ))}
            </div>
          ) : reports.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                هنوز هیچ جست‌وجویی ثبت نشده است.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                اولین جست‌وجوی خود را در بخش اسکنر اجرا کنید تا نتایج و شماره‌های تماس در آرشیو شما ذخیره شوند.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                <Radar className="h-3.5 w-3.5" />
                <span>رفتن به اسکنر</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {reports.slice(0, 5).map((report) => (
                <div
                  key={report.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {report.query}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                      <span>{formatDateFa(report.createdAtMs)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatNumberFa(report.totalResults)} آگهی</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-700 dark:text-amber-400 font-medium">
                        {formatNumberFa(report.phonesCount)} شماره تماس
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenReport(report)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <span>باز کردن</span>
                    <ArrowUpLeft className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 20 Target Sources Overview */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              ۲۰ مرجع کلیدی تحت پوشش
            </h2>
            <Globe className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            علاوه بر کل وب، اسکنر به‌طور اختصاصی هر ۲۰ پایگاه زیر را برای یافتن شماره‌های بدون نیاز به ثبت‌نام بررسی می‌کند:
          </p>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            {TARGET_PLATFORMS.map((platform, idx) => (
              <div
                key={platform.id}
                className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-200/70 dark:border-slate-800/70"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                  {formatNumberFa(idx + 1)}. {platform.name}
                </span>
                <span
                  dir="ltr"
                  className="text-[11px] font-mono-nums text-slate-400 dark:text-slate-500 truncate"
                >
                  {platform.domain}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
