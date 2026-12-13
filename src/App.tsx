import React, { useEffect, useState, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { useTheme } from './hooks/useTheme';
import { useAuth } from './hooks/useAuth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthScreen } from './components/AuthScreen';
import { NavigationShell } from './components/NavigationShell';
import { DashboardView } from './components/DashboardView';
import { ScannerView } from './components/ScannerView';
import { HistoryView } from './components/HistoryView';
import { SettingsView } from './components/SettingsView';
import { PrintableReport } from './components/PrintableReport';
import {
  GroundingReference,
  NavTab,
  SavedReport,
  SearchResultItem,
} from './types/avesta';
import {
  deleteUserReport,
  listUserReports,
  saveSearchReport,
} from './services/firestoreService';
import {
  executeGroundedSearch,
  fetchGeminiStatus,
  getSavedPersonalApiKey,
  savePersonalApiKey,
} from './services/apiService';
import { ExportReportMetadata } from './utils/exportReport';

function AvestaApp() {
  const { theme, toggleTheme } = useTheme();
  const {
    user,
    profile,
    authReady,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    refreshProfile,
    changeDisplayName,
    logout,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [reports, setReports] = useState<SavedReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  const [personalApiKey, setPersonalApiKey] = useState('');
  const [hasServerKey, setHasServerKey] = useState(false);

  const [activeReport, setActiveReport] = useState<SavedReport | null>(null);
  const [groundingRefs, setGroundingRefs] = useState<GroundingReference[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [printPayload, setPrintPayload] = useState<{
    meta: ExportReportMetadata;
    results: SearchResultItem[];
  } | null>(null);

  const loadUserWorkspace = useCallback(async (uid: string) => {
    setReportsLoading(true);
    try {
      setPersonalApiKey(getSavedPersonalApiKey(uid));
      const [fetchedReports, status] = await Promise.all([
        listUserReports(uid),
        fetchGeminiStatus().catch(() => ({ hasServerKey: false, model: 'gemini-4-hydrogen' })),
      ]);
      setReports(fetchedReports);
      setHasServerKey(Boolean(status.hasServerKey));
    } catch (err) {
      console.error('Failed loading workspace:', err);
    } finally {
      setReportsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authReady && user) {
      void loadUserWorkspace(user.uid);
    } else if (authReady && !user) {
      setReports([]);
      setActiveReport(null);
      setGroundingRefs([]);
      setPersonalApiKey('');
    }
  }, [authReady, user, loadUserWorkspace]);

  const handleSavePersonalKey = (newKey: string) => {
    if (!user) return;
    savePersonalApiKey(user.uid, newKey);
    setPersonalApiKey(newKey.trim());
  };

  const handleRunSearch = async (query: string, category: string) => {
    if (!user) return;
    setSearching(true);
    setSearchError(null);
    setGroundingRefs([]);

    try {
      const response = await executeGroundedSearch(query, category);
      setGroundingRefs(response.groundingReferences || []);

      const saved = await saveSearchReport(user.uid, response);
      setActiveReport(saved);
      setReports((prev) => [saved, ...prev]);
      await refreshProfile();
    } catch (err) {
      setSearchError(
        err instanceof Error ? err.message : 'خطا در اجرای جست‌وجوی هوشمند رخ داد.'
      );
    } finally {
      setSearching(false);
    }
  };

  const handleOpenReport = (report: SavedReport) => {
    setActiveReport(report);
    setGroundingRefs([]);
    setSearchError(null);
    setActiveTab('scanner');
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!user) return;
    await deleteUserReport(user.uid, reportId);
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    if (activeReport?.id === reportId) {
      setActiveReport(null);
    }
  };

  const handlePrintReport = (report: SavedReport, sortedItems: SearchResultItem[]) => {
    setPrintPayload({
      meta: {
        query: report.query,
        category: report.category,
        summary: report.summary,
        createdAtMs: report.createdAtMs,
        platformsScanned: report.platformsScanned,
        phonesCount: report.phonesCount,
      },
      results: sortedItems,
    });
    setTimeout(() => {
      window.print();
    }, 120);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 dark:bg-slate-950 text-slate-700 dark:text-slate-300">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-7 w-7 animate-spin text-amber-600" />
          <span className="text-sm font-medium">در حال آماده‌سازی شماره یاب اَوِستا...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        theme={theme}
        onToggleTheme={toggleTheme}
        onLoginEmail={loginWithEmail}
        onRegisterEmail={registerWithEmail}
        onLoginGoogle={loginWithGoogle}
      />
    );
  }

  return (
    <>
      <NavigationShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={toggleTheme}
        profile={profile}
        onLogout={logout}
      >
        {activeTab === 'dashboard' && (
          <DashboardView
            profile={profile}
            reports={reports}
            reportsLoading={reportsLoading}
            hasPersonalKey={Boolean(personalApiKey)}
            hasServerKey={hasServerKey}
            onNavigate={setActiveTab}
            onOpenReport={handleOpenReport}
          />
        )}

        {activeTab === 'scanner' && (
          <ScannerView
            activeReport={activeReport}
            groundingRefs={groundingRefs}
            searching={searching}
            searchError={searchError}
            onRunSearch={handleRunSearch}
            onPrintReport={handlePrintReport}
            onGoToSettings={() => setActiveTab('settings')}
            hasAnyKey={Boolean(personalApiKey) || hasServerKey}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            reports={reports}
            loading={reportsLoading}
            onOpenReport={handleOpenReport}
            onDeleteReport={handleDeleteReport}
            onGoToScanner={() => setActiveTab('scanner')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            user={user}
            profile={profile}
            theme={theme}
            onToggleTheme={toggleTheme}
            personalApiKey={personalApiKey}
            hasServerKey={hasServerKey}
            onSavePersonalKey={handleSavePersonalKey}
            onUpdateDisplayName={changeDisplayName}
            onLogout={logout}
          />
        )}
      </NavigationShell>

      <PrintableReport
        meta={printPayload?.meta || null}
        results={printPayload?.results || []}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AvestaApp />
    </ErrorBoundary>
  );
}
