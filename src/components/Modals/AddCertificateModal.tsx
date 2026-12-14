import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../Common/Modal';
import { calculateCertificateYield, formatCurrency } from '../../utils/finance';
import { PayoutFrequency } from '../../types';
import { Sparkles, Calculator, CheckCircle2 } from 'lucide-react';

export const AddCertificateModal: React.FC = () => {
  const { isAddCertModalOpen, setIsAddCertModalOpen, addCertificate, wallets, settings } = useApp();

  const [name, setName] = useState('');
  const [bankName, setBankName] = useState('البنك الأهلي المصري');
  const [principalAmount, setPrincipalAmount] = useState('100000');
  const [annualRate, setAnnualRate] = useState('23.5');
  const [payoutFrequency, setPayoutFrequency] = useState<PayoutFrequency>('monthly');
  const [durationMonths, setDurationMonths] = useState('36');
  const [destinationWalletId, setDestinationWalletId] = useState(wallets[0]?.id || '');
  const [autoDeposit, setAutoDeposit] = useState(true);
  const [notes, setNotes] = useState('');

  // Live Calculations
  const yieldInfo = calculateCertificateYield({
    principalAmount: parseFloat(principalAmount) || 0,
    annualRate: parseFloat(annualRate) || 0,
    payoutFrequency,
    durationMonths: parseInt(durationMonths) || 12,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const principal = parseFloat(principalAmount);
    const rate = parseFloat(annualRate);

    if (isNaN(principal) || principal <= 0) {
      alert('يرجى إدخال مبلغ صحيح للشهادة');
      return;
    }
    if (isNaN(rate) || rate <= 0) {
      alert('يرجى إدخال نسبة فائدة صحيحة');
      return;
    }

    addCertificate({
      name: name.trim() || `شهادة ${bankName} ${rate}%`,
      bankName: bankName.trim(),
      principalAmount: principal,
      annualRate: rate,
      payoutFrequency,
      startDate: new Date().toISOString().slice(0, 10),
      durationMonths: parseInt(durationMonths) || 12,
      destinationWalletId,
      autoDeposit,
      payoutDay: 1,
      lastPayoutDate: new Date().toISOString().slice(0, 7),
      notes: notes.trim() || undefined,
    });

    setIsAddCertModalOpen(false);
  };

  const bankPresets = [
    'البنك الأهلي المصري',
    'بنك مصر',
    'البنك التجاري الدولي (CIB)',
    'بنك القاهرة',
    'البنك العربي الأفريقي',
    'بنك QNB',
    'بنك الإسكندرية',
  ];

  return (
    <Modal
      isOpen={isAddCertModalOpen}
      onClose={() => setIsAddCertModalOpen(false)}
      title="إضافة شهادة أو وديعة بنكية"
      subtitle="احسب أرباح الشهادة واجعل العائد ينزل في حسابك تلقائياً أول كل شهر"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Certificate Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">اسم الشهادة (اختياري)</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلاً: الشهادة البلاتينية، شهادة القمة..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-amber-500 focus:bg-white"
          />
        </div>

        {/* Bank Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">اسم البنك</label>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {bankPresets.slice(0, 4).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBankName(b)}
                className={`text-[10px] px-2.5 py-1 rounded-lg border font-bold transition-colors ${
                  bankName === b
                    ? 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/50 shadow-xs'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 dark:hover:text-white'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-amber-500 focus:bg-white"
            required
          />
        </div>

        {/* Principal and Rate Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              مبلغ الشهادة ({settings.currency})
            </label>
            <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-amber-500 rounded-2xl px-3 py-2.5 transition-colors focus-within:bg-white">
              <input
                type="number"
                step="any"
                inputMode="decimal"
                dir="ltr"
                value={principalAmount}
                onChange={(e) => setPrincipalAmount(e.target.value)}
                onFocus={(e) => e.target.select()}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                placeholder="100000"
                className="flex-1 min-w-0 bg-transparent text-base font-black text-slate-900 dark:text-white outline-none text-left"
                required
              />
              <span className="text-xs font-bold text-slate-400 shrink-0 ml-1.5 select-none pointer-events-none">
                {settings.currency}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              نسبة الفائدة السنوية (%)
            </label>
            <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-amber-500 rounded-2xl px-3 py-2.5 transition-colors focus-within:bg-white">
              <input
                type="number"
                step="any"
                inputMode="decimal"
                dir="ltr"
                value={annualRate}
                onChange={(e) => setAnnualRate(e.target.value)}
                onFocus={(e) => e.target.select()}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                placeholder="23.5"
                className="flex-1 min-w-0 bg-transparent text-base font-black text-slate-900 dark:text-white outline-none text-left"
                required
              />
              <span className="text-sm font-bold text-slate-400 shrink-0 ml-1.5 select-none pointer-events-none">
                %
              </span>
            </div>
          </div>
        </div>

        {/* Payout Frequency and Duration */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">دورية صرف الفائدة</label>
            <select
              value={payoutFrequency}
              onChange={(e) => setPayoutFrequency(e.target.value as PayoutFrequency)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-amber-500 focus:bg-white"
            >
              <option value="monthly">شهرياً (الأكثر شيوعاً)</option>
              <option value="quarterly">كل 3 شهور (ربع سنوي)</option>
              <option value="semi_annually">كل 6 شهور (نصف سنوي)</option>
              <option value="annually">سنوياً</option>
              <option value="at_maturity">في نهاية المدة</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">مدة الشهادة</label>
            <select
              value={durationMonths}
              onChange={(e) => setDurationMonths(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-amber-500 focus:bg-white"
            >
              <option value="12">سنة واحدة (12 شهر)</option>
              <option value="24">سنتان (24 شهر)</option>
              <option value="36">3 سنوات (36 شهر)</option>
              <option value="60">5 سنوات (60 شهر)</option>
            </select>
          </div>
        </div>

        {/* Live Calculation Preview Card */}
        <div className="p-4 bg-gradient-to-br from-amber-50 via-slate-50 to-amber-50/40 dark:from-amber-950/30 dark:via-slate-900 dark:to-amber-950/20 border border-amber-200 dark:border-amber-500/30 rounded-2xl space-y-3 shadow-xs">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
            <Calculator className="w-4 h-4" />
            <span>حاسبة أرباح هذه الشهادة الفورية:</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">العائد الشهري:</span>
              <span className="text-sm font-extrabold text-amber-600 dark:text-amber-300">
                {formatCurrency(yieldInfo.monthlyEquivalent, settings.currency)}
              </span>
            </div>
            <div className="bg-white dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">العائد السنوي:</span>
              <span className="text-sm font-extrabold text-amber-600 dark:text-amber-300">
                {formatCurrency(yieldInfo.annualReturn, settings.currency)}
              </span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-1 border-t border-amber-200 dark:border-amber-500/20 text-xs">
            <span className="text-slate-600 dark:text-slate-300">إجمالي الأرباح لكامل المدة ({durationMonths} شهر):</span>
            <span className="font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(yieldInfo.totalDurationReturn, settings.currency)}
            </span>
          </div>
        </div>

        {/* Destination Wallet */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            إيداع أرباح الفائدة في حساب/محفظة:
          </label>
          <select
            value={destinationWalletId}
            onChange={(e) => setDestinationWalletId(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-amber-500 focus:bg-white"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} (رصيد: {formatCurrency(w.balance, settings.currency)})
              </option>
            ))}
          </select>
        </div>

        {/* Auto Deposit Checkbox */}
        <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors" onClick={() => setAutoDeposit(!autoDeposit)}>
          <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
            autoDeposit ? 'bg-amber-500 border-amber-500 text-slate-950' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
          }`}>
            {autoDeposit && <CheckCircle2 className="w-4 h-4 font-bold" />}
          </div>
          <div className="flex-1 text-right">
            <span className="text-xs font-bold text-slate-900 dark:text-white block">إيداع الفائدة تلقائياً أول كل شهر</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              يقوم التطبيق بإضافة العائد لرصيد البنك تلقائياً مع أول كل شهر وتسجيله في سجل الدخل
            </span>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black rounded-2xl shadow-sm text-sm transition-all active:scale-[0.98]"
          >
            حفظ وإضافة الشهادة
          </button>
        </div>
      </form>
    </Modal>
  );
};
