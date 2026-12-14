import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../Common/Modal';
import { Briefcase, Calendar, CheckCircle2, DollarSign, PartyPopper } from 'lucide-react';
import { formatCurrency, getSalaryCountdown } from '../../utils/finance';

interface SalaryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SalaryModal: React.FC<SalaryModalProps> = ({ isOpen, onClose }) => {
  const { settings, updateSalarySettings, claimSalaryManually, wallets } = useApp();
  const currentSalary = settings.salarySettings;

  const [hasSalary, setHasSalary] = useState(currentSalary.hasSalary);
  const [amount, setAmount] = useState(currentSalary.amount.toString());
  const [payDay, setPayDay] = useState(currentSalary.payDay.toString());
  const [destinationWalletId, setDestinationWalletId] = useState(
    currentSalary.destinationWalletId || wallets[0]?.id || ''
  );
  const [jobTitle, setJobTitle] = useState(currentSalary.jobTitle || '');
  const [companyName, setCompanyName] = useState(currentSalary.companyName || '');
  const [autoDeposit, setAutoDeposit] = useState(currentSalary.autoDeposit);

  const countdown = getSalaryCountdown(parseInt(payDay) || 25);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSalarySettings({
      hasSalary,
      amount: parseFloat(amount) || 0,
      payDay: Math.min(31, Math.max(1, parseInt(payDay) || 1)),
      destinationWalletId,
      jobTitle: jobTitle.trim() || undefined,
      companyName: companyName.trim() || undefined,
      autoDeposit,
      lastCreditedMonth: currentSalary.lastCreditedMonth,
    });
    onClose();
  };

  const handleClaimNow = () => {
    claimSalaryManually();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="إعدادات الراتب والدخل الشهري"
      subtitle="حدد كم مرتبك، ميعاد نزوله، وإيداعه التلقائي في محفظتك"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Toggle Has Salary */}
        <div
          className="flex items-center gap-3 p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          onClick={() => setHasSalary(!hasSalary)}
        >
          <div
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
              hasSalary ? 'bg-emerald-500 border-emerald-500 text-slate-950' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
            }`}
          >
            {hasSalary && <CheckCircle2 className="w-4 h-4 font-bold" />}
          </div>
          <div className="flex-1 text-right">
            <span className="text-xs font-bold text-slate-900 dark:text-white block">أتقاضى راتباً شهرياً ثابتاً</span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">تفعيل متابعة المرتب والعد التنازلي لميعاد الصرف</span>
          </div>
        </div>

        {hasSalary && (
          <>
            {/* Amount and PayDay */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  قيمة المرتب ({settings.currency})
                </label>
                <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-emerald-500 rounded-2xl px-3 py-2.5 transition-colors focus-within:bg-white">
                  <input
                    type="number"
                    step="any"
                    inputMode="decimal"
                    dir="ltr"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    onFocus={(e) => e.target.select()}
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                    placeholder="15000"
                    className="flex-1 min-w-0 bg-transparent text-base font-black text-slate-900 dark:text-white outline-none text-left"
                    required
                  />
                  <span className="text-xs font-bold text-slate-400 shrink-0 ml-1.5 select-none pointer-events-none">
                    {settings.currency}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">يوم نزول المرتب (1 - 31)</label>
                <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-emerald-500 rounded-2xl px-3 py-2.5 transition-colors focus-within:bg-white">
                  <input
                    type="number"
                    min="1"
                    max="31"
                    dir="ltr"
                    value={payDay}
                    onChange={(e) => setPayDay(e.target.value)}
                    onFocus={(e) => e.target.select()}
                    onClick={(e) => (e.target as HTMLInputElement).select()}
                    placeholder="25"
                    className="flex-1 min-w-0 bg-transparent text-base font-black text-slate-900 dark:text-white outline-none text-left"
                    required
                  />
                  <span className="text-[11px] font-bold text-slate-400 shrink-0 ml-1.5 select-none pointer-events-none whitespace-nowrap">
                    من الشهر
                  </span>
                </div>
              </div>
            </div>

            {/* Countdown Badge */}
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                <Calendar className="w-4 h-4" />
                <span>المرتب القادم في: <strong className="text-slate-900 dark:text-white">{countdown.targetFormatted}</strong></span>
              </div>
              <span className="font-extrabold bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 px-2.5 py-1 rounded-xl">
                {countdown.isToday ? '🎉 موعده اليوم!' : `متبقي ${countdown.daysRemaining} يوم`}
              </span>
            </div>

            {/* Destination Wallet */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                المحفظة أو الحساب المستلم للمرتب:
              </label>
              <select
                value={destinationWalletId}
                onChange={(e) => setDestinationWalletId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:bg-white"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} (رصيد: {formatCurrency(w.balance, settings.currency)})
                  </option>
                ))}
              </select>
            </div>

            {/* Company & Job */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">جهة العمل / الشركة (اختياري)</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="اسم الشركة أو الهيئة..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:bg-white placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">المسمى الوظيفي (اختياري)</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="مهندس، محاسب، مدير..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:bg-white placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Auto Deposit Checkbox */}
            <div
              className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
              onClick={() => setAutoDeposit(!autoDeposit)}
            >
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                  autoDeposit ? 'bg-emerald-500 border-emerald-500 text-slate-950' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                }`}
              >
                {autoDeposit && <CheckCircle2 className="w-4 h-4 font-bold" />}
              </div>
              <div className="flex-1 text-right">
                <span className="text-xs font-bold text-slate-900 dark:text-white block">إيداع المرتب تلقائياً في موعد الصرف</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  إضافة قيمة المرتب تلقائياً لحسابك وتسجيل المعاملة في يوم {payDay} من كل شهر
                </span>
              </div>
            </div>

            {/* Manual claim button */}
            <div className="p-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-200 block">هل نزل مرتبك اليوم وتريد إضافته الآن؟</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">إضافة فورية للرصيد بنقرة واحدة</span>
              </div>
              <button
                type="button"
                onClick={handleClaimNow}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-colors"
              >
                <PartyPopper className="w-3.5 h-3.5" />
                <span>استلام فوري</span>
              </button>
            </div>
          </>
        )}

        {/* Save button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold rounded-2xl shadow-sm text-sm transition-all active:scale-[0.98]"
          >
            حفظ إعدادات المرتب
          </button>
        </div>
      </form>
    </Modal>
  );
};
