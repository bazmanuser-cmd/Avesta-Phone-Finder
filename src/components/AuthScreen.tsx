import React, { useState } from 'react';
import {
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  Sun,
  Moon,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { ThemeMode } from '../hooks/useTheme';
import { mapFirebaseAuthError } from '../hooks/useAuth';

interface AuthScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onLoginEmail: (email: string, password: string) => Promise<unknown>;
  onRegisterEmail: (fullName: string, email: string, password: string) => Promise<unknown>;
  onLoginGoogle: () => Promise<unknown>;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  theme,
  onToggleTheme,
  onLoginEmail,
  onRegisterEmail,
  onLoginGoogle,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (mode === 'register' && fullName.trim().length < 2) {
      setErrorMsg('لطفاً نام و نام خانوادگی خود را وارد کنید.');
      return;
    }
    if (!email.trim()) {
      setErrorMsg('لطفاً نشانی ایمیل خود را وارد کنید.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('رمز عبور باید حداقل ۶ کاراکتر باشد.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await onLoginEmail(email, password);
      } else {
        await onRegisterEmail(fullName, email, password);
      }
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleClick = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await onLoginGoogle();
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-10 transition-colors">
      {/* Minimal Header */}
      <header className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 pb-6">
        <div className="flex items-center gap-3">
          <img
            src="/src/assets/images/brand_emblem_avesta_1797165366337.jpg"
            alt="نشان شماره یاب اَوِستا"
            className="h-10 w-10 rounded-xl object-cover border border-slate-200 dark:border-slate-800"
          />
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
            شماره یاب اَوِستا
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'تغییر به حالت روشن' : 'تغییر به حالت تیره'}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-amber-500" />
              <span>حالت روشن</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-slate-700" />
              <span>حالت تیره</span>
            </>
          )}
        </button>
      </header>

      {/* Main Split Card */}
      <main className="max-w-6xl w-full mx-auto my-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-3xl border border-slate-200 dark:border-slate-800 glass-surface overflow-hidden shadow-xl shadow-slate-900/5 dark:shadow-black/30">
          {/* Form Column */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
            <div className="mb-8">
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400 mb-2">
                Avesta Phone Finder
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug mb-3 [text-wrap:balance]">
                استخراج هوشمند شماره تماس و قیمت واقعی کالاهای صنعتی
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                برای دسترسی به اسکنر عمیق ۲۰ مرجع تخصصی ایران، آرشیو گزارش‌ها و خروجی‌های PDF و HTML وارد حساب کاربری خود شوید.
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mb-6">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                }}
                className={`py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                ورود با ایمیل
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                }}
                className={`py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                ثبت‌نام با ایمیل
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-700 dark:text-rose-300 leading-relaxed"
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    نام و نام خانوادگی
                  </label>
                  <div className="relative">
                    <UserIcon className="h-4 w-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="مثلاً: آرش محمدی"
                      maxLength={100}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 pr-10 pl-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-colors"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  نشانی ایمیل
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    autoComplete="email"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 pr-10 pl-4 py-3 text-sm text-left text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  رمز عبور
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="حداقل ۶ کاراکتر"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 pr-10 pl-11 py-3 text-sm text-left text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 px-6 py-3 text-sm font-semibold text-white transition-colors cursor-pointer shadow-sm"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowLeft className="h-4 w-4" />
                )}
                <span>{mode === 'login' ? 'ورود به پنل اَوِستا' : 'ایجاد حساب و ورود'}</span>
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span className="text-xs text-slate-400">یا</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <button
              type="button"
              onClick={handleGoogleClick}
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>ورود سریع با حساب گوگل</span>
            </button>
          </div>

          {/* Visual Side Panel */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[580px] bg-slate-900">
            <img
              src="/src/assets/images/auth_industrial_hero_1797165366624.jpg"
              alt="تجهیزات صنعتی و قطعات مکانیکی"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/20" />
            <div className="relative h-full flex flex-col justify-end p-6 sm:p-10 text-white">
              <div className="max-w-md space-y-3">
                <div className="flex items-center gap-2 text-xs text-amber-300 font-medium">
                  <span>پویش هم‌زمان ۲۰ مرجع تخصصی</span>
                  <span aria-hidden="true">·</span>
                  <span>استخراج شماره صریح فروشنده</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold leading-snug">
                  دسترسی مستقیم به فروشندگان ماشین‌آلات سنگین، قطعات یدکی و تجهیزات صنعتی
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  بررسی یکپارچه شیپور، باما، ایستگاه، ایران‌تجارت، باسلام، ایمالز و ۱۴ مرجع معتبر دیگر با مرتب‌سازی خودکار قیمت و خروجی استاندارد گزارش.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto pt-6 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>شماره یاب اَوِستا — جست‌وجوی عمیق و استخراج شماره تماس</span>
        <span>دسترسی اختصاصی کاربران احراز هویت‌شده</span>
      </footer>
    </div>
  );
};
