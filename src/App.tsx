import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navigation/Navbar';
import { DashboardView } from './components/Views/DashboardView';
import { WalletsView } from './components/Views/WalletsView';
import { CertificatesView } from './components/Views/CertificatesView';
import { RecurringBillsView } from './components/Views/RecurringBillsView';
import { TransactionsView } from './components/Views/TransactionsView';
import { AutoSyncView } from './components/Views/AutoSyncView';
import { AnalyticsView } from './components/Views/AnalyticsView';
import { SettingsView } from './components/Views/SettingsView';
import { DebtsView } from './components/Views/DebtsView';
import { AssetsView } from './components/Views/AssetsView';
import { SavingsGoalsView } from './components/Views/SavingsGoalsView';
import { ZakatView } from './components/Views/ZakatView';
import { AppLockOverlay } from './components/Security/AppLockOverlay';
import { AddTransactionModal } from './components/Modals/AddTransactionModal';
import { EditTransactionModal } from './components/Modals/EditTransactionModal';
import { TransferModal } from './components/Modals/TransferModal';
import { AddCertificateModal } from './components/Modals/AddCertificateModal';
import { AddWalletModal } from './components/Modals/AddWalletModal';
import { ToastContainer } from './components/Common/ToastContainer';
import { OfflineBanner } from './components/Common/OfflineBanner';

const MainContent: React.FC = () => {
  const { activeTab, handleIncomingFinancialMessage } = useApp();

  // Listen for native Android notifications/SMS forwarded from Flousi APK WebView bridge
  useEffect(() => {
    (window as any).handleIncomingAndroidNotification = (text: string) => {
      if (text) {
        handleIncomingFinancialMessage(text);
      }
    };

    // If running inside Android Native wrapper, check for any pending events that arrived while closed
    try {
      if (typeof (window as any).AndroidBridge !== 'undefined' && (window as any).AndroidBridge.checkPendingEvents) {
        (window as any).AndroidBridge.checkPendingEvents();
      }
    } catch (e) {
      console.warn('AndroidBridge check failed:', e);
    }

    return () => {
      delete (window as any).handleIncomingAndroidNotification;
    };
  }, [handleIncomingFinancialMessage]);

  return (
    <div className="min-h-screen bg-slate-100/70 dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-200">
      {/* Offline Indicator Banner */}
      <OfflineBanner />

      {/* Top Navbar */}
      <Navbar />

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-5">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'wallets' && <WalletsView />}
        {activeTab === 'certificates' && <CertificatesView />}
        {activeTab === 'bills' && <RecurringBillsView />}
        {activeTab === 'debts' && <DebtsView />}
        {activeTab === 'assets' && <AssetsView />}
        {activeTab === 'goals' && <SavingsGoalsView />}
        {activeTab === 'zakat' && <ZakatView />}
        {activeTab === 'transactions' && <TransactionsView />}
        {activeTab === 'autosync' && <AutoSyncView />}
        {activeTab === 'analytics' && <AnalyticsView />}
        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Global Footer with Developer Credits & WhatsApp */}
      <footer className="w-full border-t border-slate-200/80 dark:border-slate-900 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md py-4 px-4 text-center text-xs text-slate-500 dark:text-slate-400 pb-28 md:pb-6 transition-colors">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 text-right sm:text-right">
            <span className="font-medium">
              صُنع بإتقان وشغف في مصر 🇪🇬 بواسطة:{' '}
              <strong className="text-slate-800 dark:text-slate-200 font-extrabold">م. محمد سلام (Mohamed Sallam)</strong>
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              إصدار مستقر v2.5
            </span>
          </div>
          <a
            href="https://wa.me/201014698287?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D9%85%D8%AD%D9%85%D8%AF%20%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D8%A3%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D9%85%D8%B9%D9%83%20%D8%A8%D8%AE%D8%B5%D9%88%D8%B5%20%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%20%D9%81%D9%84%D9%88%D8%B3%D9%8A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-bold transition-all text-[11px]"
          >
            <span>💬 واتساب المطور: 01014698287</span>
          </a>
        </div>
      </footer>

      {/* Global Modals */}
      <AddTransactionModal />
      <EditTransactionModal />
      <TransferModal />
      <AddCertificateModal />
      <AddWalletModal />

      {/* Security PIN Lock Screen */}
      <AppLockOverlay />

      {/* Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
};

export default App;
