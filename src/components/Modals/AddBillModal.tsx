import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../Common/Modal';
import { EXPENSE_CATEGORIES } from '../../utils/constants';
import { formatCurrency } from '../../utils/finance';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';

interface AddBillModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddBillModal: React.FC<AddBillModalProps> = ({ isOpen, onClose }) => {
  const { addRecurringBill, wallets, settings } = useApp();

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState('1');
  const [walletId, setWalletId] = useState(wallets[0]?.id || '');
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0].name);
  const [autoDeduct, setAutoDeduct] = useState(true);
  const [notes, setNotes] = useState('');

  const quickPresets = [
    { name: 'إيجار الشقة', category: 'سكن وإيجار', icon: 'Home' },
    { name: 'فاتورة الإنترنت المنزلي', category: 'فواتير ومرافق', icon: 'Receipt' },
    { name: 'اشتراك الجيم', category: 'صحة وأدوية', icon: 'HeartPulse' },
    { name: 'فاتورة الكهرباء / الغاز', category: 'فواتير ومرافق', icon: 'Zap' },
    { name: 'قسط كارت الفيزا / القرض', category: 'أقساط والتزامات', icon: 'CreditCard' },
    { name: 'جمعية شهرية', category: 'أقساط والتزامات', icon: 'PiggyBank' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    const day = parseInt(dueDay);

    if (!name.trim()) {
      alert('يرجى إدخال اسم الالتزام');
      return;
    }
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('يرجى إدخال مبلغ صحيح');
      return;
    }
    if (isNaN(day) || day < 1 || day > 31) {
      alert('يرجى تحديد يوم صحيح بين 1 و 31');
      return;
    }

    addRecurringBill({
      name: name.trim(),
      amount: parsedAmount,
      dueDay: day,
      walletId,
      category,
      autoDeduct,
      notes: notes.trim() || undefined,
    });

    setName('');
    setAmount('');
    setNotes('');
    onClose();
  };

  const handleSelectPreset = (preset: typeof quickPresets[0]) => {
    setName(preset.name);
    setCategory(preset.category);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="إضافة التزام أو مصروف شهري ثابت"
      subtitle="حدد الميعاد والمحفظة المسحوب منها، ويتم خصمه تلقائياً كل شهر"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Quick Presets */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">اقتراحات سريعة:</label>
          <div className="flex flex-wrap gap-1.5">
            {quickPresets.map((p) => (
              <button
                key={p.name}
                type="button"
                onClick={() => handleSelectPreset(p)}
                className={`text-[11px] font-bold px-2.5 py-1 rounded-xl border transition-colors ${
                  name === p.name
                    ? 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40 shadow-xs'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900 dark:bg-slate-950 dark:text-slate-400 dark:border-slate-800 dark:hover:text-white'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">اسم الالتزام أو الفاتورة</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: إيجار، نت وي، اشتراك جيم، قسط..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-rose-500 focus:bg-white"
            required
          />
        </div>

        {/* Amount & Due Day */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              المبلغ الشهري ({settings.currency})
            </label>
            <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-rose-500 rounded-2xl px-3 py-2.5 transition-colors focus-within:bg-white">
              <input
                type="number"
                step="any"
                inputMode="decimal"
                dir="ltr"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                onFocus={(e) => e.target.select()}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                placeholder="1000"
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
              يوم الدفع من كل شهر
            </label>
            <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-rose-500 rounded-2xl px-3 py-2.5 transition-colors focus-within:bg-white">
              <input
                type="number"
                min="1"
                max="31"
                dir="ltr"
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
                onFocus={(e) => e.target.select()}
                onClick={(e) => (e.target as HTMLInputElement).select()}
                placeholder="1"
                className="flex-1 min-w-0 bg-transparent text-base font-black text-slate-900 dark:text-white outline-none text-left"
                required
              />
              <span className="text-[11px] font-bold text-slate-400 shrink-0 ml-1.5 select-none pointer-events-none whitespace-nowrap">
                من الشهر
              </span>
            </div>
          </div>
        </div>

        {/* Source Wallet */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            يُدفع أو يُخصم من أي محفظة؟ (بنك / كاش / إنستا):
          </label>
          <select
            value={walletId}
            onChange={(e) => setWalletId(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-rose-500 focus:bg-white"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} (رصيد: {formatCurrency(w.balance, settings.currency)})
              </option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">التصنيف</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-rose-500 focus:bg-white"
          >
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Auto Deduct Toggle */}
        <div
          className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          onClick={() => setAutoDeduct(!autoDeduct)}
        >
          <div
            className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
              autoDeduct ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
            }`}
          >
            {autoDeduct && <CheckCircle2 className="w-4 h-4 font-bold" />}
          </div>
          <div className="flex-1 text-right">
            <span className="text-xs font-bold text-slate-900 dark:text-white block">
              خصم المبلغ تلقائياً كل شهر في موعده
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">
              يخصم من المحفظة المحددة تلقائياً يوم {dueDay} من كل شهر ويسجل كمصروف دون تدخل منك
            </span>
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">ملاحظات (اختياري)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="مثال: رقم حساب المالك، كود السداد..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-rose-500 focus:bg-white placeholder:text-slate-400"
          />
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-extrabold rounded-2xl shadow-sm text-sm transition-all active:scale-[0.98]"
          >
            حفظ الالتزام الشهري
          </button>
        </div>
      </form>
    </Modal>
  );
};
