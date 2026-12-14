import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Wallet as WalletIcon,
  Award,
  Receipt,
  PieChart,
  Settings,
  Plus,
  ArrowLeftRight,
  TrendingUp,
  Radio,
  CalendarClock,
  Menu,
  X,
  ChevronLeft,
  Eye,
  EyeOff,
  Users,
  Coins,
  Target,
  Scale,
  Sun,
  Moon,
} from 'lucide-react';
import { formatCurrency } from '../../utils/finance';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    setIsAddTxModalOpen,
    setIsTransferModalOpen,
    totalNetWorth,
    settings,
    isPrivacyMode,
    togglePrivacyMode,
    isDarkMode,
    toggleTheme,
  } = useApp();

  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);

  // Desktop all navigation links
  const allNavItems = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'wallets', label: 'المحافظ', icon: WalletIcon },
    { id: 'certificates', label: 'الشهادات', icon: Award },
    { id: 'bills', label: 'الالتزامات', icon: CalendarClock },
    { id: 'debts', label: 'الديون', icon: Users },
    { id: 'assets', label: 'الذهب', icon: Coins },
    { id: 'goals', label: 'الأهداف', icon: Target },
    { id: 'zakat', label: 'الزكاة', icon: Scale },
    { id: 'transactions', label: 'العمليات', icon: Receipt },
    { id: 'autosync', label: 'الربط التلقائي', icon: Radio },
    { id: 'analytics', label: 'التقارير', icon: PieChart },
    { id: 'settings', label: 'الإعدادات', icon: Settings },
  ];

  // Mobile bottom 4 fixed tabs
  const mobilePrimaryTabs = [
    { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
    { id: 'wallets', label: 'المحافظ', icon: WalletIcon },
    { id: 'certificates', label: 'الشهادات', icon: Award },
    { id: 'bills', label: 'الالتزامات', icon: CalendarClock },
  ];

  // Mobile "المزيد" menu items
  const mobileSecondaryItems = [
    { id: 'debts', label: 'الديون والجمعيات', desc: 'سجل السلف، المستحقات، والجمعيات', icon: Users, color: '#10b981' },
    { id: 'assets', label: 'الذهب والعملات الأجنبية', desc: 'متابعة قيمة الذهب والسبائك والدولار', icon: Coins, color: '#f59e0b' },
    { id: 'goals', label: 'الحصالات وأهداف التوفير', desc: 'خطط التوفير نحو أهدافك المالية', icon: Target, color: '#ec4899' },
    { id: 'zakat', label: 'حاسبة زكاة المال والذهب', desc: 'حساب النصاب الشرعي ومقدار 2.5% بدقة', icon: Scale, color: '#10b981' },
    { id: 'transactions', label: 'سجل العمليات', desc: 'كل المصاريف والإيداعات والتحويلات', icon: Receipt, color: '#3b82f6' },
    { id: 'autosync', label: 'الربط التلقائي وقراءة الرسائل', desc: 'استماع مباشر لرسائل إنستاباي والبنوك', icon: Radio, color: '#6366f1' },
    { id: 'analytics', label: 'التقارير والإحصائيات', desc: 'أين ذهبت أموالك ومخططات الصرف', icon: PieChart, color: '#06b6d4' },
    { id: 'settings', label: 'الإعدادات والأمان', desc: 'المرتب، العملة، قفل PIN، والنسخ الاحتياطي', icon: Settings, color: '#8b5cf6' },
  ];

  const isSecondaryActive = mobileSecondaryItems.some((item) => item.id === activeTab);

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setIsMoreMenuOpen(false);
  };

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-[#0d1117]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.07] px-4 py-3 transition-colors duration-200">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 dark:bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-extrabold text-base shadow-sm">
              فـ
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900 dark:text-white text-base tracking-tight">فلوسي</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                {settings.userName ? `أهلاً ${settings.userName}` : 'المحفظة المالية'}
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/90 dark:bg-white/[0.04] p-1 rounded-2xl border border-slate-200/80 dark:border-white/[0.06] transition-colors">
            {allNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Quick Header Action Buttons */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle Button (Light / Dark) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl transition-all bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08]"
              title={isDarkMode ? 'التحويل إلى الوضع الفاتح (نهاري)' : 'التحويل إلى الوضع الداكن (ليلي)'}
              aria-label="تغيير المظهر"
            >
              {isDarkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {/* Privacy Mode Toggle */}
            <button
              onClick={togglePrivacyMode}
              className={`p-2 rounded-xl transition-all ${
                isPrivacyMode
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08]'
              }`}
              title={isPrivacyMode ? 'إظهار الأرقام' : 'إخفاء الأرقام (وضع الخصوصية)'}
            >
              {isPrivacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>

            {/* Transfer Modal Button */}
            <button
              onClick={() => setIsTransferModalOpen(true)}
              className="hidden sm:flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.05] dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/[0.08] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors"
              title="تحويل بين المحافظ"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
              <span>تحويل</span>
            </button>

            {/* Add Transaction Button */}
            <button
              onClick={() => setIsAddTxModalOpen(true)}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs transition-all active:scale-95 shadow-sm shadow-emerald-600/20"
            >
              <Plus className="w-4 h-4" />
              <span>تسجيل عملية</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile "المزيد" Bottom Sheet Dialog */}
      {isMoreMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div
            className="fixed inset-0"
            onClick={() => setIsMoreMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 rounded-t-3xl shadow-2xl p-5 pb-8 space-y-4 z-10 animate-in slide-in-from-bottom duration-300">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">الأقسام الإضافية</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">سجل العمليات، التقارير، والربط التلقائي</p>
              </div>
              <button
                onClick={() => setIsMoreMenuOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
              {mobileSecondaryItems.map((sec) => {
                const Icon = sec.icon;
                const isSelected = activeTab === sec.id;
                return (
                  <button
                    key={sec.id}
                    onClick={() => handleSelectTab(sec.id)}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border transition-all text-right ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-white shadow-sm font-bold'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                        style={{ backgroundColor: sec.color }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-xs font-black text-slate-900 dark:text-white block">{sec.label}</span>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">{sec.desc}</span>
                      </div>
                    </div>
                    <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed 5-Grid Bottom App Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200/90 dark:border-slate-800/90 py-1 px-1 pb-[max(0.6rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(0,0,0,0.05)] dark:shadow-2xl transition-colors">
        <div className="grid grid-cols-5 w-full items-center">
          {/* Primary 4 Tabs */}
          {mobilePrimaryTabs.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelectTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-0.5 rounded-2xl transition-all relative ${
                  isActive
                    ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-emerald-50 dark:bg-emerald-500/15 scale-110' : ''}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-bold mt-0.5 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {item.label}
                </span>
                {isActive && (
                  <div className="w-1.5 h-1.5 bg-emerald-500 dark:bg-emerald-400 rounded-full mt-0.5" />
                )}
              </button>
            );
          })}

          {/* 5th Tab: "المزيد" */}
          <button
            onClick={() => setIsMoreMenuOpen(true)}
            className={`flex flex-col items-center justify-center py-1.5 px-0.5 rounded-2xl transition-all relative ${
              isSecondaryActive || isMoreMenuOpen
                ? 'text-emerald-600 dark:text-emerald-400 font-extrabold'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <div className={`p-1 rounded-xl transition-all ${isSecondaryActive || isMoreMenuOpen ? 'bg-emerald-50 dark:bg-emerald-500/15 scale-110' : ''}`}>
              <Menu className="w-5 h-5" />
            </div>
            <span className={`text-[10px] font-bold mt-0.5 ${isSecondaryActive || isMoreMenuOpen ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
              المزيد
            </span>
            {(isSecondaryActive || isMoreMenuOpen) && (
              <div className="w-1.5 h-1.5 bg-emerald-500 dark:bg-emerald-400 rounded-full mt-0.5" />
            )}
          </button>
        </div>
      </nav>
    </>
  );
};
