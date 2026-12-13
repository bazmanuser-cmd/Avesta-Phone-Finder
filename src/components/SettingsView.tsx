import React, { useState } from 'react';
import {
  KeyRound,
  User as UserIcon,
  Save,
  Trash2,
  FlaskConical,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  LogOut,
  Sun,
  Moon,
  MailCheck,
} from 'lucide-react';
import { User, sendEmailVerification } from 'firebase/auth';
import { UserProfile } from '../types/avesta';
import { ThemeMode } from '../hooks/useTheme';
import { testGeminiApiKey } from '../services/apiService';

interface SettingsViewProps {
  user: User;
  profile: UserProfile | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  personalApiKey: string;
  hasServerKey: boolean;
  onSavePersonalKey: (newKey: string) => void;
  onUpdateDisplayName: (newName: string) => Promise<void>;
  onLogout: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  user,
  profile,
  theme,
  onToggleTheme,
  personalApiKey,
  hasServerKey,
  onSavePersonalKey,
  onUpdateDisplayName,
  onLogout,
}) => {
  const [nameInput, setNameInput] = useState(profile?.displayName || user.displayName || '');
  const [savingName, setSavingName] = useState(false);
  const [nameFeedback, setNameFeedback] = useState<string | null>(null);

  const [keyInput, setKeyInput] = useState(personalApiKey);
  const [showKey, setShowKey] = useState(false);
  const [keyFeedback, setKeyFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [testingKey, setTestingKey] = useState(false);

  const [sendingVerify, setSendingVerify] = useState(false);
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setSavingName(true);
    setNameFeedback(null);
    try {
      await onUpdateDisplayName(nameInput.trim());
      setNameFeedback('نام کاربری با موفقیت به‌روزرسانی شد.');
    } catch {
      setNameFeedback('خطا در ذخیره نام کاربری.');
    } finally {
      setSavingName(false);
    }
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    onSavePersonalKey(keyInput.trim());
    setKeyFeedback({
      type: 'success',
      text: keyInput.trim()
        ? 'کلید شخصی جمنای در مرورگر شما ذخیره شد.'
        : 'کلید شخصی پاک شد و در صورت فعال بودن، از کلید سرور استفاده می‌شود.',
    });
  };

  const handleClearKey = () => {
    setKeyInput('');
    onSavePersonalKey('');
    setKeyFeedback({
      type: 'success',
      text: 'کلید شخصی جمنای حذف شد.',
    });
  };

  const handleTestKey = async () => {
    setTestingKey(true);
    setKeyFeedback(null);
    try {
      const targetKey = keyInput.trim();
      const res = await testGeminiApiKey(targetKey, !targetKey);
      setKeyFeedback({
        type: 'success',
        text: res.message || `اتصال با مدل ${res.model || 'Gemini'} برقرار شد.`,
      });
    } catch (err) {
      setKeyFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'خطا در تست کلید API.',
      });
    } finally {
      setTestingKey(false);
    }
  };

  const handleSendVerifyEmail = async () => {
    setSendingVerify(true);
    setVerifyFeedback(null);
    try {
      await sendEmailVerification(user);
      setVerifyFeedback('لینک تأیید به ایمیل شما ارسال شد.');
    } catch {
      setVerifyFeedback('امکان ارسال ایمیل تأیید در حال حاضر وجود ندارد.');
    } finally {
      setSendingVerify(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6 sm:p-8">
        <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mb-1">
          پیکربندی و امنیت حساب
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          تنظیمات حساب کاربری و کلید API
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          اطلاعات حساب خود را مدیریت کنید و کلید اختصاصی Google Gemini API را ثبت و آزمایش نمایید.
        </p>
      </section>

      {/* Personal Gemini API Key Section */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6 sm:p-8 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                کلید شخصی Google Gemini API
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              کلید شخصی شما به‌صورت اختصاصی برای درخواست‌های اسکنر استفاده می‌شود و تمام ارتباطات با گوگل جمنای از طریق سرور امن برنامه انجام می‌گیرد.
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 p-3.5 text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            وضعیت کلید پیش‌فرض سرور:{' '}
            <strong className="text-slate-900 dark:text-slate-200">
              {hasServerKey ? 'فعال و آماده به کار' : 'تنظیم نشده'}
            </strong>
          </span>
          <span>
            وضعیت کلید شخصی:{' '}
            <strong className="text-amber-700 dark:text-amber-400">
              {personalApiKey ? 'ذخیره‌شده' : 'خالی'}
            </strong>
          </span>
        </div>

        <form onSubmit={handleSaveKey} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              کلید API جمنای (AIza...)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                dir="ltr"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pr-4 pl-11 py-3 text-sm font-mono-nums text-left text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'مخفی کردن کلید' : 'نمایش کلید'}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Save className="h-4 w-4" />
              <span>ذخیره کلید شخصی</span>
            </button>

            <button
              type="button"
              onClick={handleTestKey}
              disabled={testingKey}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-55 px-5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors cursor-pointer whitespace-nowrap"
            >
              {testingKey ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FlaskConical className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              )}
              <span>تست صحت کلید API</span>
            </button>

            {personalApiKey && (
              <button
                type="button"
                onClick={handleClearKey}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="h-4 w-4" />
                <span>حذف کلید</span>
              </button>
            )}
          </div>
        </form>

        {keyFeedback && (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-xs sm:text-sm ${
              keyFeedback.type === 'success'
                ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                : 'border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
            }`}
          >
            {keyFeedback.type === 'success' ? (
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            )}
            <span>{keyFeedback.text}</span>
          </div>
        )}
      </section>

      {/* Profile & Account Details */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 glass-surface p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <UserIcon className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            مشخصات حساب کاربری
          </h2>
        </div>

        <form onSubmit={handleSaveName} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              نام نمایشی
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              maxLength={100}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ایمیل حساب
            </label>
            <input
              type="text"
              dir="ltr"
              readOnly
              value={user.email || ''}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/60 px-4 py-2.5 text-sm text-left text-slate-500 dark:text-slate-400"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={savingName || !nameInput.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {savingName ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>ذخیره نام</span>
            </button>
          </div>
        </form>

        {nameFeedback && (
          <p className="text-xs text-emerald-600 dark:text-emerald-400">{nameFeedback}</p>
        )}

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span>
              وضعیت ایمیل:{' '}
              <strong className={user.emailVerified ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                {user.emailVerified ? 'تأیید شده' : 'در انتظار تأیید'}
              </strong>
            </span>

            {!user.emailVerified && (
              <button
                type="button"
                disabled={sendingVerify}
                onClick={handleSendVerifyEmail}
                className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400 hover:underline font-medium cursor-pointer"
              >
                <MailCheck className="h-3.5 w-3.5" />
                <span>{sendingVerify ? 'در حال ارسال...' : 'ارسال لینک تأیید ایمیل'}</span>
              </button>
            )}
            {verifyFeedback && <span className="text-emerald-600 dark:text-emerald-400">{verifyFeedback}</span>}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-500" />
                  <span>حالت روشن</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4" />
                  <span>حالت تیره</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>خروج از حساب</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
