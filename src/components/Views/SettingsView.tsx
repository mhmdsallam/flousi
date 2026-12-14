import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Settings,
  Briefcase,
  Coins,
  Download,
  Upload,
  FileSpreadsheet,
  RotateCcw,
  Smartphone,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MessageCircle,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  KeyRound,
  Printer,
  Check,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { SalaryModal } from '../Modals/SalaryModal';
import { formatCurrency, getSalaryCountdown } from '../../utils/finance';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    exportBackupJSON,
    importBackupJSON,
    resetToDemoData,
    clearAllData,
    transactions,
    wallets,
    setPinCode,
    disablePin,
    isPrivacyMode,
    togglePrivacyMode,
    exportStatementCSV,
    printStatement,
    themeMode,
    setThemeMode,
    isDarkMode,
  } = useApp();

  const [isSalaryModalOpen, setIsSalaryModalOpen] = useState(false);
  const [currency, setCurrency] = useState(settings.currency);

  // PIN Setup State
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  const salaryCountdown = getSalaryCountdown(settings.salarySettings.payDay || 25);

  const handleCurrencySave = (newCurr: string) => {
    setCurrency(newCurr);
    updateSettings({ currency: newCurr });
  };

  const handleSavePin = () => {
    if (newPin.length !== 4 || !/^\d{4}$/.test(newPin)) {
      setPinError('يجب أن يتكون الرمز من 4 أرقام بالضبط');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('الرمز وتأكيد الرمز غير متطابقين');
      return;
    }
    setPinCode(newPin);
    setIsPinModalOpen(false);
    setNewPin('');
    setConfirmPin('');
    setPinError('');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        importBackupJSON(content);
      }
    };
    reader.readAsText(file);
  };

  const exportCSV = () => {
    // Generate CSV of transactions
    const headers = ['التاريخ', 'النوع', 'المبلغ', 'العملة', 'التصنيف', 'المحفظة', 'ملاحظات'];
    const rows = transactions.map((t) => {
      const w = wallets.find((wall) => wall.id === t.walletId);
      const typeStr = t.type === 'expense' ? 'مصروف' : t.type === 'income' ? 'دخل' : 'تحويل';
      return [
        `"${t.date}"`,
        `"${typeStr}"`,
        t.amount,
        `"${settings.currency}"`,
        `"${t.category}"`,
        `"${w?.name || ''}"`,
        `"${t.note || ''}"`,
      ];
    });

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `kashf_hesab_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Header */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-md transition-colors">
        <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span>الإعدادات والبيانات والمظهر</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          تخصيص المظهر (الفاتح والداكن)، المرتب الشهري، العملة، الأمان، والنسخ الاحتياطي
        </p>
      </div>

      {/* 0. Theme & Appearance Selector */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-md space-y-4 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
            {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">مظهر التطبيق والوضع البصري</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              اختر الوضع الذي يناسب عينيك وراحتك في الاستخدام اليومي
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* Light Mode */}
          <button
            onClick={() => setThemeMode('light')}
            className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between relative ${
              themeMode === 'light'
                ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/10 ring-2 ring-emerald-500/30 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                <Sun className="w-5 h-5" />
              </div>
              {themeMode === 'light' && (
                <span className="flex items-center gap-1 text-[11px] font-black text-emerald-600 bg-emerald-100/80 px-2 py-0.5 rounded-full">
                  <Check className="w-3 h-3" /> نشط
                </span>
              )}
            </div>
            <div>
              <span className="text-xs font-black text-slate-900 dark:text-white block">☀️ الوضع الفاتح (نهاري)</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block leading-relaxed">
                واجهات نقية مريحة للعين ووضوح فائق تحت ضوء النهار كالتطبيقات البنكية الرسمية
              </span>
            </div>
          </button>

          {/* Dark Mode */}
          <button
            onClick={() => setThemeMode('dark')}
            className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between relative ${
              themeMode === 'dark'
                ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/10 ring-2 ring-emerald-500/30 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                <Moon className="w-5 h-5" />
              </div>
              {themeMode === 'dark' && (
                <span className="flex items-center gap-1 text-[11px] font-black text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                  <Check className="w-3 h-3" /> نشط
                </span>
              )}
            </div>
            <div>
              <span className="text-xs font-black text-slate-900 dark:text-white block">🌙 الوضع الداكن (ليلي)</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block leading-relaxed">
                تصميم أسود عميق يقلل إجهاد العين ليلاً ويوفر استهلاك بطارية الشاشات OLED
              </span>
            </div>
          </button>

          {/* System Mode */}
          <button
            onClick={() => setThemeMode('system')}
            className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between relative ${
              themeMode === 'system'
                ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-500/10 ring-2 ring-emerald-500/30 shadow-sm'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-400">
                <Monitor className="w-5 h-5" />
              </div>
              {themeMode === 'system' && (
                <span className="flex items-center gap-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 px-2 py-0.5 rounded-full">
                  <Check className="w-3 h-3" /> نشط
                </span>
              )}
            </div>
            <div>
              <span className="text-xs font-black text-slate-900 dark:text-white block">💻 تلقائي (حسب النظام)</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block leading-relaxed">
                يتبع إعدادات هاتفك أو متصفحك تلقائياً دون تدخل يدوي
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* 1. Salary Card Settings */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-md transition-colors">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">إعدادات المرتب الشهري</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {settings.salarySettings.hasSalary
                  ? `مرتب بقيمة ${formatCurrency(settings.salarySettings.amount, settings.currency)} يوم ${settings.salarySettings.payDay} من كل شهر`
                  : 'لم يتم تفعيل المرتب بعد'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsSalaryModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm"
          >
            تعديل المرتب
          </button>
        </div>

        {settings.salarySettings.hasSalary && (
          <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/80 dark:border-slate-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
              <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>موعد الصرف القادم: <strong>{salaryCountdown.targetFormatted}</strong></span>
            </div>
            <span className="text-[10px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full">
              {salaryCountdown.isToday ? 'موعده اليوم!' : `متبقي ${salaryCountdown.daysRemaining} يوم`}
            </span>
          </div>
        )}
      </div>

      {/* 2. Currency Selector */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-md space-y-3 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">رمز العملة</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">اختر العملة التي تفضل عرض الأرقام بها</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {['ج.م', 'USD $', 'ر.س', 'د.إ', 'دينار', 'EUR €'].map((curr) => (
            <button
              key={curr}
              onClick={() => handleCurrencySave(curr)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                settings.currency === curr
                  ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md font-black'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {curr}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Security & Privacy */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-md space-y-4 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">الأمان وحماية الخصوصية</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">قفل التطبيق برقم سري 4 أرقام ووضع إخفاء الأرصدة</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* PIN Lock Controller */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${settings.security?.isPinEnabled ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">قفل التطبيق برقم سري</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {settings.security?.isPinEnabled ? 'مفعل (رمز من 4 أرقام)' : 'معطل (الدخول مباشر)'}
                </span>
              </div>
            </div>

            {settings.security?.isPinEnabled ? (
              <button
                onClick={disablePin}
                className="px-3 py-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-600 dark:text-rose-300 border border-rose-500/30 text-xs font-bold transition-colors"
              >
                إيقاف القفل
              </button>
            ) : (
              <button
                onClick={() => {
                  setNewPin('');
                  setConfirmPin('');
                  setPinError('');
                  setIsPinModalOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm"
              >
                تعيين رمز سري
              </button>
            )}
          </div>

          {/* Privacy Mode Controller */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${isPrivacyMode ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                {isPrivacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">وضع الخصوصية (إخفاء الأرقام)</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {isPrivacyMode ? 'الأرصدة مخفية حالياً (••••••)' : 'الأرصدة معروضة بشكل طبيعي'}
                </span>
              </div>
            </div>

            <button
              onClick={togglePrivacyMode}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                isPrivacyMode
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {isPrivacyMode ? 'إظهار الأرقام' : 'إخفاء الأرقام'}
            </button>
          </div>
        </div>
      </div>

      {/* 4. Financial Statements & Printable Reports */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-md space-y-4 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-teal-500/15 text-teal-600 dark:text-teal-400">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">كشف الحساب والتقارير الشهرية</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              طباعة كشف حساب بتصميم بنكي رسمي أو تصدير العمليات إلى ملف Excel
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* Print PDF Statement */}
          <button
            onClick={() => printStatement()}
            className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500/50 rounded-2xl text-right flex items-center justify-between group transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform">
                <Printer className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">طباعة كشف حساب (PDF)</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">تقرير منسق جاهز للطباعة أو الحفظ كـ PDF</span>
              </div>
            </div>
            <span className="text-xs text-blue-600 dark:text-blue-400 font-bold">معاينة ↗</span>
          </button>

          {/* Export Excel / CSV */}
          <button
            onClick={() => exportStatementCSV()}
            className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-emerald-500/50 rounded-2xl text-right flex items-center justify-between group transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">تصدير إلى Excel (CSV)</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">يدعم اللغة العربية بنقاء كامل دون تشفير</span>
              </div>
            </div>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">تنزيل ↓</span>
          </button>
        </div>
      </div>

      {/* 5. Backup and Export */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/50 dark:shadow-md space-y-4 transition-colors">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">النسخ الاحتياطي وتصفير البيانات</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              بياناتك محفوظة بأمان وسرية تامة على جهازك. يمكنك تنزيل نسخة احتياطية أو استعادتها في أي وقت.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* Download JSON Backup */}
          <button
            onClick={exportBackupJSON}
            className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-right flex items-center justify-between group transition-colors"
          >
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">حفظ نسخة احتياطية</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">تنزيل ملف JSON شامل</span>
            </div>
            <Download className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform" />
          </button>

          {/* Import JSON Backup */}
          <label className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-2xl text-right flex items-center justify-between group transition-colors cursor-pointer">
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-white block">استعادة من ملف</span>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">استيراد ملف JSON احتياطي</span>
            </div>
            <Upload className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform" />
            <input type="file" accept=".json" onChange={handleImportFile} className="hidden" />
          </label>
        </div>

        {/* Clear all data */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-rose-600 dark:text-rose-400 block">تصفير كافة الحسابات والبيانات (0.00 ج.م)</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-500">مسح كل المعاملات والشهادات والبدء من الصفر</span>
          </div>
          <button
            onClick={() => {
              if (confirm('هل أنت متأكد من تصفير كافة الحسابات والبيانات والبدء من الصفر (0.00 ج.م)؟')) {
                clearAllData();
              }
            }}
            className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 hover:dark:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-bold transition-colors flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>تصفير الآن</span>
          </button>
        </div>
      </div>

      {/* 4. How to Install on Mobile Guide (PWA Instructions) */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-white via-slate-50 to-emerald-50/40 dark:from-slate-900 dark:to-emerald-950/30 border border-slate-200 dark:border-emerald-500/20 shadow-sm transition-colors">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">طريقة تثبيت التطبيق على الموبايل كأنه تطبيق أصلي</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">ليفتح بشاشة كاملة وبسرعة فائقة دون شريط المتصفح</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-300 mt-2">
          {/* iPhone */}
          <div className="p-3.5 bg-white dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-sm">
            <span className="font-extrabold text-slate-900 dark:text-white block">📱 على أجهزة آيفون (iPhone - Safari):</span>
            <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
              <li>افتح الرابط في متصفح <strong>سفاري (Safari)</strong>.</li>
              <li>اضغط على زر المشاركة بالأسفل <strong>(Share / مربع به سهم للأعلى)</strong>.</li>
              <li>اختر <strong>"إضافة إلى الشاشة الرئيسية" (Add to Home Screen)</strong>.</li>
              <li>سيظهر التطبيق بأيقونته الخضراء على شاشتك الرئيسية مباشرة!</li>
            </ol>
          </div>

          {/* Android */}
          <div className="p-3.5 bg-white dark:bg-slate-950/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-1.5 shadow-sm">
            <span className="font-extrabold text-slate-900 dark:text-white block">🤖 على أجهزة أندرويد (Android - Chrome):</span>
            <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
              <li>افتح الرابط في متصفح <strong>جوجل كروم (Chrome)</strong>.</li>
              <li>اضغط على الثلاث نقاط بالأعلى <strong className="text-slate-900 dark:text-white">⋮</strong>.</li>
              <li>اختر <strong>"تثبيت التطبيق" (Install App)</strong> أو "إضافة إلى الشاشة الرئيسية".</li>
              <li>سيتم تثبيته فوراً كتطبيق كامل على هاتفك!</li>
            </ol>
          </div>
        </div>
      </div>

      {/* 5. Developer Info & WhatsApp Link */}
      <div className="p-5 rounded-3xl bg-gradient-to-br from-white via-emerald-50/30 to-slate-50 dark:from-slate-900 dark:via-emerald-950/20 dark:to-slate-900 border border-emerald-500/30 shadow-md transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-emerald-500/20 shrink-0">
              MS
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">تطوير وتصميم وبرمجة</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                  المطور البشري
                </span>
              </div>
              <h3 className="text-base font-black text-slate-900 dark:text-white mt-0.5">محمد سلام (Mohamed Sallam)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">صنع بكل فخر واعتزاز كمنتج محلي بأعلى معايير الإتقان والتجربة البنكية</p>
            </div>
          </div>

          <a
            href="https://wa.me/201014698287?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20%D9%85%D8%AD%D9%85%D8%AF%20%D8%B3%D9%84%D8%A7%D9%85%D8%8C%20%D8%A3%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D9%85%D8%B9%D9%83%20%D8%A8%D8%AE%D8%B5%D9%88%D8%B5%20%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%20%D9%81%D9%84%D9%88%D8%B3%D9%8A"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] text-white font-black text-xs shadow-lg shadow-emerald-600/20 transition-all active:scale-95 shrink-0"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>تواصل عبر واتساب (01014698287)</span>
          </a>
        </div>
      </div>

      <SalaryModal
        isOpen={isSalaryModalOpen}
        onClose={() => setIsSalaryModalOpen(false)}
      />

      {/* Set PIN Modal */}
      {isPinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white">تعيين رقم سري للقفل</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">أدخل 4 أرقام لحماية التطبيق</p>
              </div>
            </div>

            {pinError && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs text-center font-bold">
                {pinError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-700 dark:text-slate-300 font-bold block mb-1">الرمز الجديد (4 أرقام):</label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl py-2 px-3 text-center text-xl font-mono tracking-widest text-slate-900 dark:text-white outline-none"
                  placeholder="••••"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs text-slate-700 dark:text-slate-300 font-bold block mb-1">تأكيد الرمز:</label>
                <input
                  type="password"
                  maxLength={4}
                  inputMode="numeric"
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-emerald-500 rounded-xl py-2 px-3 text-center text-xl font-mono tracking-widest text-slate-900 dark:text-white outline-none"
                  placeholder="••••"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handleSavePin}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors"
              >
                حفظ وتفعيل القفل
              </button>
              <button
                onClick={() => {
                  setIsPinModalOpen(false);
                  setNewPin('');
                  setConfirmPin('');
                  setPinError('');
                }}
                className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-xs transition-colors"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
