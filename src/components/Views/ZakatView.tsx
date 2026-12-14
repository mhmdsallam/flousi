import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Coins,
  Wallet as WalletIcon,
  Award,
  Users,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Calendar,
  Sparkles,
  ArrowDownLeft,
  DollarSign,
  Scale,
  HeartHandshake,
} from 'lucide-react';
import { formatCurrency } from '../../utils/finance';
import { Modal } from '../Common/Modal';

export const ZakatView: React.FC = () => {
  const {
    wallets,
    settings,
    isPrivacyMode,
    totalLiquidBalance,
    totalCertificatesPrincipal,
    totalGoldValue,
    totalCurrenciesValue,
    totalDebtsOwedToMe,
    totalDebtsIOwe,
    totalPendingBillsThisMonth,
    addTransaction,
    monthlyExpectedCertYield,
  } = useApp();

  // Settings & Toggles for calculation
  const [goldGramPrice, setGoldGramPrice] = useState<number>(3750); // Default 21K price
  const [includeCertificates, setIncludeCertificates] = useState<'principal' | 'yield_only' | 'none'>('principal');
  const [includeGold, setIncludeGold] = useState<boolean>(true); // Gold for savings vs adornment
  const [includeDebtsOwedToMe, setIncludeDebtsOwedToMe] = useState<boolean>(true);
  const [deductDebtsIOwe, setDeductDebtsIOwe] = useState<boolean>(true);
  const [calendarType, setCalendarType] = useState<'lunar' | 'solar'>('lunar'); // 2.5% vs 2.577%

  // Pay Zakat Modal state
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payWalletId, setPayWalletId] = useState(wallets[0]?.id || '');
  const [payAmount, setPayAmount] = useState<string>('');
  const [payNote, setPayNote] = useState<string>('إخراج زكاة المال السنوية');

  // Nisab = 85 grams of 21K Gold
  const nisabValue = useMemo(() => {
    return 85 * (goldGramPrice || 3750);
  }, [goldGramPrice]);

  // Breakdown calculations
  const liquidCashAmount = totalLiquidBalance;

  const certsAmount = useMemo(() => {
    if (includeCertificates === 'principal') return totalCertificatesPrincipal;
    if (includeCertificates === 'yield_only') return monthlyExpectedCertYield * 12; // Annual yield
    return 0;
  }, [includeCertificates, totalCertificatesPrincipal, monthlyExpectedCertYield]);

  const goldAmount = includeGold ? totalGoldValue : 0;
  const currenciesAmount = totalCurrenciesValue;
  const debtsOwedToMeAmount = includeDebtsOwedToMe ? totalDebtsOwedToMe : 0;
  const debtsToDeduct = deductDebtsIOwe ? totalDebtsIOwe + totalPendingBillsThisMonth : 0;

  // Zakatable Pool (الوعاء الزكوي)
  const zakatablePool = useMemo(() => {
    const totalAssets =
      liquidCashAmount +
      certsAmount +
      goldAmount +
      currenciesAmount +
      debtsOwedToMeAmount;

    return Math.max(0, totalAssets - debtsToDeduct);
  }, [
    liquidCashAmount,
    certsAmount,
    goldAmount,
    currenciesAmount,
    debtsOwedToMeAmount,
    debtsToDeduct,
  ]);

  // Check if reached Nisab
  const hasReachedNisab = zakatablePool >= nisabValue;

  // Zakat percentage: 2.5% for Lunar (Hijri) / 2.577% for Solar (Gregorian)
  const zakatRate = calendarType === 'lunar' ? 0.025 : 0.02577;

  // Due Zakat Amount
  const dueZakatAmount = useMemo(() => {
    if (!hasReachedNisab) return 0;
    return Math.round(zakatablePool * zakatRate);
  }, [zakatablePool, hasReachedNisab, zakatRate]);

  const handleOpenPayModal = () => {
    setPayAmount(dueZakatAmount.toString());
    setIsPayModalOpen(true);
  };

  const handleRecordZakatPayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(payAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('يرجى إدخال مبلغ صحيح');
      return;
    }

    addTransaction({
      type: 'expense',
      amount,
      walletId: payWalletId,
      category: 'تبرعات وصدقات',
      date: new Date().toISOString(),
      note: payNote.trim() || 'إخراج زكاة المال',
    });

    setIsPayModalOpen(false);
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Header Card */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Scale className="w-4 h-4" />
                حاسبة زكاة المال والذهب الشرعية
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {formatCurrency(dueZakatAmount, settings.currency, isPrivacyMode)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {hasReachedNisab
                ? `قيمة الزكاة الواجبة بنسبة ${calendarType === 'lunar' ? '2.5% (سنة هجرية)' : '2.577% (سنة ميلادية)'} إذا حال عليها الحول`
                : 'أموالك الحالية لم تبلغ النصاب الشرعي بعد'}
            </p>
          </div>

          {hasReachedNisab && (
            <button
              onClick={handleOpenPayModal}
              className="flex items-center justify-center gap-2 px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold rounded-2xl text-xs transition-all active:scale-95 shadow-sm"
            >
              <HeartHandshake className="w-4 h-4" />
              <span>إخراج وتسجيل الزكاة الآن</span>
            </button>
          )}
        </div>

        {/* Nisab Status Card */}
        <div
          className={`p-4 rounded-2xl border transition-all ${
            hasReachedNisab
              ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-500/30 text-emerald-900 dark:text-emerald-300'
              : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl mt-0.5 shrink-0 ${
                hasReachedNisab ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {hasReachedNisab ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            </div>
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                  {hasReachedNisab
                    ? 'بلغت أموالك النصاب الشرعي وتجب فيها الزكاة'
                    : 'أموالك لم تبلغ النصاب الشرعي بعد (لا زكاة واجبة)'}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  قيمة النصاب: <strong className="text-amber-600 dark:text-amber-400 font-black">{formatCurrency(nisabValue, settings.currency, isPrivacyMode)}</strong> (85 جرام عيار 21)
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {hasReachedNisab
                  ? 'الوعاء الزكوي الصافي لديك تجاوز قيمة 85 جرام من الذهب عيار 21. يلزم إخراج الزكاة بشرط أن يكون قد مر على امتلاك هذا النصاب عام هجري كامل (حول).'
                  : `متبقي ${formatCurrency(Math.max(0, nisabValue - zakatablePool), settings.currency, isPrivacyMode)} لبلوغ النصاب الشرعي.`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Calibration & Nisab Price Settings */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/40 dark:shadow-none space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-amber-500 dark:text-amber-400" />
            <span className="text-xs font-bold text-slate-900 dark:text-white">معايير الحساب وسعر جرام الذهب:</span>
          </div>
          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-[#0d1117] p-1 rounded-xl border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setCalendarType('lunar')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                calendarType === 'lunar' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              هجري (2.5%)
            </button>
            <button
              onClick={() => setCalendarType('solar')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                calendarType === 'solar' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              ميلادي (2.577%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3 bg-slate-50 dark:bg-[#181f2c] rounded-2xl border border-slate-200/80 dark:border-white/[0.04]">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
              سعر جرام الذهب عيار 21 (لتحديد النصاب بالجنيه):
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={goldGramPrice}
                onChange={(e) => setGoldGramPrice(parseFloat(e.target.value) || 0)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-sm font-black text-amber-600 dark:text-amber-300 outline-none focus:border-amber-500"
              />
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 shrink-0">ج.م / جرام</span>
            </div>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
              النصاب الشرعي = 85 جرام × {goldGramPrice} = {formatCurrency(nisabValue, settings.currency)}
            </span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-[#181f2c] rounded-2xl border border-slate-200/80 dark:border-white/[0.04]">
            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
              كيفية حساب زكاة الشهادات والودائع البنكية:
            </label>
            <select
              value={includeCertificates}
              onChange={(e) => setIncludeCertificates(e.target.value as any)}
              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl px-3 py-2 outline-none focus:border-emerald-500"
            >
              <option value="principal">تزكية أصل الشهادة بالكامل (2.5% على رأس المال)</option>
              <option value="yield_only">تزكية العائد والأرباح فقط (إذا كان لغرض المعيشة)</option>
              <option value="none">استثناء الشهادات من الحساب</option>
            </select>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
              وفق الفتوى المعتمدة لاحتياجاتك
            </span>
          </div>
        </div>
      </div>

      {/* 3. Itemized Zakatable Pool (الوعاء الزكوي) */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/40 dark:shadow-none space-y-3">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <span>تفاصيل أموالك الداخلة في حساب الزكاة</span>
        </h3>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/60 text-xs">
          {/* Liquid Cash */}
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <WalletIcon className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">السيولة النقدية والمحافظ</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">كاش في الجيب، الحسابات البنكية، وإنستاباي</span>
              </div>
            </div>
            <strong className="text-sm font-black text-slate-900 dark:text-white">
              +{formatCurrency(liquidCashAmount, settings.currency, isPrivacyMode)}
            </strong>
          </div>

          {/* Certificates */}
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">الشهادات والودائع البنكية</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {includeCertificates === 'principal' ? 'أصل مبالغ الشهادات' : includeCertificates === 'yield_only' ? 'عائد الشهادات السنوي' : 'مستثناة'}
                </span>
              </div>
            </div>
            <strong className="text-sm font-black text-slate-900 dark:text-white">
              +{formatCurrency(certsAmount, settings.currency, isPrivacyMode)}
            </strong>
          </div>

          {/* Gold & Bullion */}
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-yellow-50 dark:bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
                <Coins className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">الذهب والسبائك الاستثمارية</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">سبائك وجنيهات ذهب للادخار (حلي الزينة لا زكاة فيها)</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIncludeGold(!includeGold)}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                  includeGold
                    ? 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                {includeGold ? 'مشمول' : 'مستثنى كحلي زينة'}
              </button>
              <strong className="text-sm font-black text-slate-900 dark:text-white">
                +{formatCurrency(goldAmount, settings.currency, isPrivacyMode)}
              </strong>
            </div>
          </div>

          {/* Foreign Currencies */}
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <DollarSign className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">العملات الأجنبية (مقوم بالجنيه)</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">دولار، يورو، ريال، درهم بسعر الصرف الحالي</span>
              </div>
            </div>
            <strong className="text-sm font-black text-slate-900 dark:text-white">
              +{formatCurrency(currenciesAmount, settings.currency, isPrivacyMode)}
            </strong>
          </div>

          {/* Debts Owed to me */}
          <div className="py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-500/10 text-teal-600 dark:text-teal-400">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">ديون لك عند الآخرين (مرجوة السداد)</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">المبالغ المتوقع استردادها من أصدقاء أو معارف</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIncludeDebtsOwedToMe(!includeDebtsOwedToMe)}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                  includeDebtsOwedToMe
                    ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                {includeDebtsOwedToMe ? 'مرجوة' : 'ميؤوس منها'}
              </button>
              <strong className="text-sm font-black text-slate-900 dark:text-white">
                +{formatCurrency(debtsOwedToMeAmount, settings.currency, isPrivacyMode)}
              </strong>
            </div>
          </div>

          {/* Deductions: Debts I owe */}
          <div className="py-3 flex items-center justify-between text-rose-600 dark:text-rose-400">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-rose-700 dark:text-rose-300 block">يخصم: ديون والتزامات عاجلة عليك</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">سلف للغير + فواتير وأقساط مطلوبة حالاً</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDeductDebtsIOwe(!deductDebtsIOwe)}
                className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                  deductDebtsIOwe
                    ? 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                }`}
              >
                {deductDebtsIOwe ? 'تخصم' : 'لا تخصم'}
              </button>
              <strong className="text-sm font-black text-rose-600 dark:text-rose-400">
                -{formatCurrency(debtsToDeduct, settings.currency, isPrivacyMode)}
              </strong>
            </div>
          </div>
        </div>

        {/* Total Net Pool Summary */}
        <div className="p-4 bg-slate-50 dark:bg-[#181f2c] rounded-2xl border border-slate-200/80 dark:border-white/[0.06] flex items-center justify-between mt-3">
          <div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-300 block">صافي الوعاء الخاضع للزكاة:</span>
            <span className="text-[11px] text-slate-500">إجمالي الأموال الزكوية الصافية</span>
          </div>
          <span className="text-xl font-black text-slate-900 dark:text-white">
            {formatCurrency(zakatablePool, settings.currency, isPrivacyMode)}
          </span>
        </div>
      </div>

      {/* Pay Zakat Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="تسجيل إخراج الزكاة 🤝"
        subtitle="توثيق إخراج الزكاة وخصمها من محفظتك كمعاملة شرعية موثقة"
      >
        <form onSubmit={handleRecordZakatPayment} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">مبلغ الزكاة المخرج ({settings.currency}):</label>
            <input
              type="number"
              step="any"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-emerald-500 rounded-2xl px-4 py-3 text-xl font-black text-slate-900 dark:text-white outline-none focus:bg-white dark:focus:bg-slate-950"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">الخصم من محفظة:</label>
            <div className="grid grid-cols-2 gap-2">
              {wallets.map((w) => (
                <button
                  type="button"
                  key={w.id}
                  onClick={() => setPayWalletId(w.id)}
                  className={`p-3 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                    payWalletId === w.id
                      ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-500/10 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-500 dark:text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <span className="text-xs font-bold text-slate-900 dark:text-white truncate">{w.name}</span>
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">رصيد: {formatCurrency(w.balance, settings.currency)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">ملاحظة أو بيان:</label>
            <input
              type="text"
              value={payNote}
              onChange={(e) => setPayNote(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:bg-white dark:focus:bg-slate-950"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-black rounded-2xl text-sm transition-all shadow-sm active:scale-95"
          >
            تأكيد تسجيل إخراج الزكاة (تقبل الله)
          </button>
        </form>
      </Modal>
    </div>
  );
};
