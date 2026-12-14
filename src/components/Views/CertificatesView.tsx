import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Award,
  Plus,
  Calculator,
  Coins,
  Calendar,
  CheckCircle2,
  Trash2,
  Edit2,
  Sparkles,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { calculateCertificateYield, formatCurrency } from '../../utils/finance';
import { PayoutFrequency } from '../../types';

export const CertificatesView: React.FC = () => {
  const {
    certificates,
    wallets,
    settings,
    totalCertificatesPrincipal,
    monthlyExpectedCertYield,
    setIsAddCertModalOpen,
    manuallyCollectCertificateYield,
    deleteCertificate,
    addCertificate,
    isPrivacyMode,
  } = useApp();

  // Calculator State
  const [calcPrincipal, setCalcPrincipal] = useState('100000');
  const [calcRate, setCalcRate] = useState('23.5');
  const [calcFrequency, setCalcFrequency] = useState<PayoutFrequency>('monthly');
  const [calcDuration, setCalcDuration] = useState('36');

  const calcYield = calculateCertificateYield({
    principalAmount: parseFloat(calcPrincipal) || 0,
    annualRate: parseFloat(calcRate) || 0,
    payoutFrequency: calcFrequency,
    durationMonths: parseInt(calcDuration) || 12,
  });

  const handleAddCalculatedToPortfolio = () => {
    addCertificate({
      name: `شهادة تجريبية ${calcRate}%`,
      bankName: 'البنك الأهلي المصري',
      principalAmount: parseFloat(calcPrincipal) || 0,
      annualRate: parseFloat(calcRate) || 0,
      payoutFrequency: calcFrequency,
      startDate: new Date().toISOString().slice(0, 10),
      durationMonths: parseInt(calcDuration) || 12,
      destinationWalletId: wallets[0]?.id || '',
      autoDeposit: true,
      payoutDay: 1,
      lastPayoutDate: new Date().toISOString().slice(0, 7),
      notes: 'تمت إضافتها من الحاسبة التفاعلية',
    });
  };

  const totalAnnualExpectedYield = monthlyExpectedCertYield * 12;

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Header & Summary Stats */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-sm transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                محفظة الشهادات والودائع البنكية
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalCertificatesPrincipal, settings.currency, isPrivacyMode)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              إجمالي المبالغ المستثمرة والمحجوزة في الشهادات
            </p>
          </div>

          <button
            onClick={() => setIsAddCertModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition-all active:scale-95 shadow-sm font-black"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شهادة جديدة</span>
          </button>
        </div>

        {/* Expected Yield Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <div className="p-3 bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">العائد الشهري المضمون</span>
            <span className="text-base font-black text-amber-600 dark:text-amber-300">
              {formatCurrency(monthlyExpectedCertYield, settings.currency, isPrivacyMode)}
            </span>
            <span className="text-[9px] text-emerald-600 dark:text-emerald-400 block mt-0.5">يضاف لرصيدك أول كل شهر</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">إجمالي العائد السنوي</span>
            <span className="text-base font-black text-amber-600 dark:text-amber-300">
              {formatCurrency(totalAnnualExpectedYield, settings.currency, isPrivacyMode)}
            </span>
            <span className="text-[9px] text-slate-500 dark:text-slate-400 block mt-0.5">خلال 12 شهراً</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">عدد الشهادات النشطة</span>
            <span className="text-base font-black text-slate-900 dark:text-white">
              {certificates.length} شهادات
            </span>
            <span className="text-[9px] text-blue-600 dark:text-blue-400 block mt-0.5">في مختلف البنوك</span>
          </div>
        </div>
      </div>

      {/* 2. Certificates List */}
      <div>
        <h3 className="text-sm font-black text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <span>الشهادات المسجلة حالياً</span>
          <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full font-bold">
            {certificates.length}
          </span>
        </h3>

        {certificates.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-center text-xs text-slate-400">
            لا توجد شهادات بنكية مسجلة حالياً. اضغط على "إضافة شهادة جديدة" لتسجيل شهاداتك وحساب أرباحها.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {certificates.map((cert) => {
              const yieldInfo = calculateCertificateYield(cert);
              const destWallet = wallets.find((w) => w.id === cert.destinationWalletId);

              return (
                <div
                  key={cert.id}
                  className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800/80 hover:border-amber-500/40 transition-all p-4 sm:p-5 flex flex-col justify-between shadow-sm shadow-slate-200/50 dark:shadow-lg relative overflow-hidden"
                >
                  {/* Subtle top banner strip */}
                  <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-amber-500 to-yellow-400" />

                  <div>
                    {/* Header */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2.5 py-0.5 rounded-full">
                          {cert.bankName}
                        </span>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white mt-1">{cert.name}</h4>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            if (confirm(`هل أنت متأكد من حذف ${cert.name}؟`)) {
                              deleteCertificate(cert.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="حذف الشهادة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/60 mb-3 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">مبلغ الشهادة (الأصل)</span>
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          {formatCurrency(cert.principalAmount, settings.currency, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">نسبة الفائدة</span>
                        <span className="text-sm font-black text-amber-600 dark:text-amber-400">
                          {cert.annualRate}% سنوياً
                        </span>
                      </div>
                    </div>

                    {/* Yield Calculations Breakdown */}
                    <div className="space-y-1.5 text-xs mb-3">
                      <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800/60">
                        <span className="text-slate-500 dark:text-slate-400">العائد الشهري الذي تحصل عليه:</span>
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                          {formatCurrency(yieldInfo.monthlyEquivalent, settings.currency, isPrivacyMode)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800/60">
                        <span className="text-slate-500 dark:text-slate-400">إجمالي العائد السنوي:</span>
                        <span className="font-extrabold text-amber-700 dark:text-amber-300">
                          {formatCurrency(yieldInfo.annualReturn, settings.currency, isPrivacyMode)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-100 dark:border-slate-800/60">
                        <span className="text-slate-500 dark:text-slate-400">مدة الشهادة:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{cert.durationMonths} شهراً</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-slate-500 dark:text-slate-400">محفظة استلام الفائدة:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{destWallet?.name || 'البنك'}</span>
                      </div>
                    </div>

                    {/* Auto Deposit Badge */}
                    <div className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-950/40 rounded-xl text-[11px] text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800/50">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {cert.autoDeposit
                          ? 'ميزة الإيداع التلقائي مفعلة: ينزل العائد أول كل شهر في حسابك تلقائياً'
                          : 'الإيداع التلقائي معطل'}
                      </span>
                    </div>
                  </div>

                  {/* Manual Payout Action */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => manuallyCollectCertificateYield(cert.id)}
                      className="w-full py-2.5 px-3 bg-amber-50 hover:bg-amber-100 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                    >
                      <Coins className="w-4 h-4" />
                      <span>صرف وإيداع عائد الشهر يدوياً الآن</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Interactive Certificate Simulator & Calculator */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-5 shadow-sm shadow-slate-200/50 dark:shadow-lg transition-colors">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">حاسبة الشهادات والودائع التفاعلية</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              جرّب أي مبلغ وأي نسبة فائدة لتعرف كم سيأتيك شهرياً وسنوياً قبل شراء الشهادة!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {/* Controls */}
          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                المبلغ المراد ربطه شهادة ({settings.currency})
              </label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                dir="ltr"
                value={calcPrincipal}
                onChange={(e) => setCalcPrincipal(e.target.value)}
                onFocus={(e) => e.target.select()}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                placeholder="100000"
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-black text-slate-900 dark:text-white text-left outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  نسبة الفائدة السنوية (%)
                </label>
                <input
                  type="number"
                  step="any"
                  inputMode="decimal"
                  dir="ltr"
                  value={calcRate}
                  onChange={(e) => setCalcRate(e.target.value)}
                  onFocus={(e) => e.target.select()}
                  onClick={(e) => (e.target as HTMLInputElement).select()}
                  placeholder="23.5"
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm font-black text-slate-900 dark:text-white text-left outline-none focus:border-amber-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">مدة الشهادة</label>
                <select
                  value={calcDuration}
                  onChange={(e) => setCalcDuration(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-white outline-none focus:border-amber-500 transition-colors"
                >
                  <option value="12">سنة واحدة (12 شهر)</option>
                  <option value="24">سنتان (24 شهر)</option>
                  <option value="36">3 سنوات (36 شهر)</option>
                  <option value="60">5 سنوات (60 شهر)</option>
                </select>
              </div>
            </div>

            {/* Quick Rate Buttons */}
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold block mb-1">نسب شهادات شهيرة حالياً:</span>
              <div className="flex flex-wrap gap-1.5">
                {['19', '21.5', '23.5', '27', '30'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setCalcRate(r)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                      calcRate === r
                        ? 'bg-amber-500 text-slate-950 border-amber-500 font-black'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500'
                    }`}
                  >
                    {r}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Result Card */}
          <div className="bg-slate-50 dark:bg-[#181f2c] p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.05] flex flex-col justify-between">
            <div className="space-y-3">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" />
                نتيجة الحساب المتوقعة:
              </span>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">العائد كل شهر</span>
                  <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(calcYield.monthlyEquivalent, settings.currency)}
                  </span>
                </div>

                <div className="p-3 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">العائد في السنة</span>
                  <span className="text-base font-black text-amber-600 dark:text-amber-300">
                    {formatCurrency(calcYield.annualReturn, settings.currency)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-white dark:bg-slate-900/90 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs space-y-1 shadow-sm">
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300">
                  <span>إجمالي أرباح الـ ({calcDuration} شهر):</span>
                  <span className="font-black text-slate-900 dark:text-white">{formatCurrency(calcYield.totalDurationReturn, settings.currency)}</span>
                </div>
                <div className="flex justify-between items-center text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <span>المبلغ الكلي بنهاية المدة (الأصل + الأرباح):</span>
                  <span className="font-black text-emerald-600 dark:text-emerald-400">{formatCurrency(calcYield.totalAtMaturity, settings.currency)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleAddCalculatedToPortfolio}
              className="mt-3 w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة هذه الشهادة لمحفظتي الآن</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
