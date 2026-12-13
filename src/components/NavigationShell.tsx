import React from 'react';
import {
  LayoutDashboard,
  Radar,
  History,
  Settings,
  Sun,
  Moon,
  LogOut,
} from 'lucide-react';
import { NavTab, UserProfile } from '../types/avesta';
import { ThemeMode } from '../hooks/useTheme';

interface NavigationShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  profile: UserProfile | null;
  onLogout: () => Promise<void>;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'داشبورد', shortLabel: 'داشبورد', icon: LayoutDashboard },
  { id: 'scanner', label: 'اسکنر و فایندر', shortLabel: 'اسکنر', icon: Radar },
  { id: 'history', label: 'تاریخچه گزارش‌ها', shortLabel: 'تاریخچه', icon: History },
  { id: 'settings', label: 'تنظیمات حساب', shortLabel: 'تنظیمات', icon: Settings },
];

export const NavigationShell: React.FC<NavigationShellProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  profile,
  onLogout,
  children,
}) => {
  return (
    <div className="no-print min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors">
      {/* Desktop Right Sidebar (RTL first flex child renders on the right) */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen border-l border-slate-200 dark:border-slate-800/90 glass-surface p-6 justify-between">
        <div className="space-y-8">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/images/brand_emblem_avesta_1797165366337.jpg"
              alt="شماره یاب اَوِستا"
              className="h-11 w-11 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
            />
            <div className="min-w-0">
              <div className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                شماره یاب اَوِستا
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Avesta Phone Finder
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav aria-label="منوی اصلی" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls */}
        <div className="space-y-3 pt-6 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span>{theme === 'dark' ? 'حالت روشن' : 'حالت تیره'}</span>
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-500" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-200/60 dark:bg-slate-900 px-3.5 py-2.5">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {profile?.displayName || 'کاربر'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                {profile?.email || ''}
              </div>
            </div>
            <button
              type="button"
              onClick={onLogout}
              title="خروج از حساب"
              aria-label="خروج از حساب"
              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Compact Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 glass-surface border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/src/assets/images/brand_emblem_avesta_1797165366337.jpg"
              alt="شماره یاب اَوِستا"
              className="h-8 w-8 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
            />
            <span className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
              شماره یاب اَوِستا
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="تغییر تم"
            className="h-10 w-10 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-500" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="ناوبری موبایل"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 glass-surface border-t border-slate-200 dark:border-slate-800 px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="truncate max-w-full">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
