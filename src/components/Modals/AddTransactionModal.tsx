import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../Common/Modal';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../utils/constants';
import { IconRenderer } from '../Common/IconRenderer';
import { formatCurrency } from '../../utils/finance';
import { TransactionType } from '../../types';

export const AddTransactionModal: React.FC = () => {
  const { isAddTxModalOpen, setIsAddTxModalOpen, addTransaction, wallets, settings } = useApp();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState<string>('');
  const [walletId, setWalletId] = useState<string>(wallets[0]?.id || '');
  const [category, setCategory] = useState<string>(EXPENSE_CATEGORIES[0].name);
  const [note, setNote] = useState<string>('');
  const [date, setDate] = useState<string>(() => {
    const now = new Date();
    // format YYYY-MM-DDTHH:mm
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  });

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('يرجى إدخال مبلغ صحيح أكبر من صفر');
      return;
    }

    if (!walletId) {
      alert('يرجى اختيار المحفظة');
      return;
    }

    addTransaction({
      type,
      amount: parsedAmount,
      walletId,
      category,
      note: note.trim() || undefined,
      date: new Date(date).toISOString(),
    });

    // Reset form
    setAmount('');
    setNote('');
    setIsAddTxModalOpen(false);
  };

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === 'expense') {
      setCategory(EXPENSE_CATEGORIES[0].name);
    } else {
      setCategory(INCOME_CATEGORIES[0].name);
    }
  };

  const selectedWallet = wallets.find((w) => w.id === walletId);

  return (
    <Modal
      isOpen={isAddTxModalOpen}
      onClose={() => setIsAddTxModalOpen(false)}
      title="تسجيل عملية جديدة"
      subtitle="سجل مصاريفك أو دخلك بسهولة لتحديث الأرصدة فوراً"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type Toggle: Expense / Income */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              type === 'expense'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>💸 تسجيل مَصروف</span>
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              type === 'income'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>💰 تسجيل دَخل</span>
          </button>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            المبلغ ({settings.currency})
          </label>
          <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-emerald-500 rounded-2xl px-4 py-3 transition-colors focus-within:bg-white">
            <input
              type="number"
              step="any"
              inputMode="decimal"
              dir="ltr"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onFocus={(e) => e.target.select()}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              placeholder="0.00"
              autoFocus
              className="flex-1 min-w-0 bg-transparent text-2xl font-black text-slate-900 dark:text-white text-left tracking-wider outline-none"
              required
            />
            <span className="text-sm font-bold text-slate-400 shrink-0 ml-2 pointer-events-none select-none">
              {settings.currency}
            </span>
          </div>
        </div>

        {/* Wallet Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            {type === 'expense' ? 'خصم من محفظة:' : 'إيداع في محفظة:'}
          </label>
          <div className="grid grid-cols-2 gap-2">
            {wallets.map((w) => {
              const isSelected = walletId === w.id;
              return (
                <button
                  type="button"
                  key={w.id}
                  onClick={() => setWalletId(w.id)}
                  className={`p-3 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-500/10 text-emerald-950 dark:text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{w.name}</span>
                    <IconRenderer name={w.iconName} className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    رصيد: {formatCurrency(w.balance, settings.currency)}
                  </span>
                </button>
              );
            })}
          </div>
          {type === 'expense' && selectedWallet && selectedWallet.balance < (parseFloat(amount) || 0) && (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-bold">
              ⚠️ تنبيه: رصيد المحفظة الحالي أقل من هذا المبلغ.
            </p>
          )}
        </div>

        {/* Category Picker */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            التصنيف: <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">{category}</span>
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto p-1.5 border border-slate-200 dark:border-slate-800/80 rounded-2xl bg-slate-50/70 dark:bg-slate-950/40">
            {categories.map((cat) => {
              const isSelected = category === cat.name;
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setCategory(cat.name)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 shadow-xs'
                      : 'border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80'
                  }`}
                >
                  <div
                    className="p-1.5 rounded-lg mb-1"
                    style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                  >
                    <IconRenderer name={cat.icon} className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-bold truncate max-w-full">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date and Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">التاريخ والوقت</label>
            <input
              type="datetime-local"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">ملاحظة أو تفاصيل (اختياري)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="مثال: فاتورة كهرباء، كارفور..."
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:bg-white"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold rounded-2xl shadow-sm text-sm transition-all active:scale-[0.98]"
          >
            تأكيد وحفظ العملية
          </button>
        </div>
      </form>
    </Modal>
  );
};
