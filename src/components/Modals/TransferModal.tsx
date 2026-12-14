import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../Common/Modal';
import { ArrowLeftRight, ArrowDown } from 'lucide-react';
import { formatCurrency } from '../../utils/finance';

export const TransferModal: React.FC = () => {
  const { isTransferModalOpen, setIsTransferModalOpen, wallets, transferBetweenWallets, settings } = useApp();

  const [fromWalletId, setFromWalletId] = useState<string>(wallets[0]?.id || '');
  const [toWalletId, setToWalletId] = useState<string>(wallets[1]?.id || wallets[0]?.id || '');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');

  const fromWallet = wallets.find((w) => w.id === fromWalletId);
  const toWallet = wallets.find((w) => w.id === toWalletId);

  const parsedAmount = parseFloat(amount) || 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) {
      alert('يرجى إدخال مبلغ صحيح');
      return;
    }

    if (fromWalletId === toWalletId) {
      alert('لا يمكن التحويل لنفس المحفظة! يرجى اختيار محفظتين مختلفتين.');
      return;
    }

    const success = transferBetweenWallets(fromWalletId, toWalletId, parsedAmount, note.trim() || undefined);
    if (success) {
      setAmount('');
      setNote('');
      setIsTransferModalOpen(false);
    }
  };

  return (
    <Modal
      isOpen={isTransferModalOpen}
      onClose={() => setIsTransferModalOpen(false)}
      title="تحويل داخلي بين المحافظ"
      subtitle="سحب كاش من البنك، أو تحويل لإنستاباي أو فودافون كاش دون احتسابه كمصروف"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* From Wallet */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">تحويل من (المحفظة المسحوب منها):</label>
          <select
            value={fromWalletId}
            onChange={(e) => setFromWalletId(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name} (الرصيد: {formatCurrency(w.balance, settings.currency)})
              </option>
            ))}
          </select>
        </div>

        {/* Transfer Indicator Icon */}
        <div className="flex justify-center -my-1">
          <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-blue-600 dark:text-blue-400 shadow-xs">
            <ArrowDown className="w-5 h-5" />
          </div>
        </div>

        {/* To Wallet */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">تحويل إلى (المحفظة المستلمة):</label>
          <select
            value={toWalletId}
            onChange={(e) => setToWalletId(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white"
          >
            {wallets.map((w) => (
              <option key={w.id} value={w.id} disabled={w.id === fromWalletId}>
                {w.name} (الرصيد: {formatCurrency(w.balance, settings.currency)}) {w.id === fromWalletId ? '(المحفظة المصدر)' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Amount */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            مبلغ التحويل ({settings.currency})
          </label>
          <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-blue-500 rounded-2xl px-4 py-3 transition-colors focus-within:bg-white">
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
              className="flex-1 min-w-0 bg-transparent text-2xl font-black text-slate-900 dark:text-white text-left tracking-wider outline-none"
              required
            />
            <span className="text-sm font-bold text-slate-400 shrink-0 ml-2 pointer-events-none select-none">
              {settings.currency}
            </span>
          </div>
        </div>

        {/* Real-time Preview */}
        {fromWallet && toWallet && parsedAmount > 0 && (
          <div className="p-3.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 rounded-2xl space-y-2 text-xs">
            <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
              <span>رصيد {fromWallet.name} بعد التحويل:</span>
              <span className={`font-bold ${fromWallet.balance - parsedAmount < 0 ? 'text-rose-600 dark:text-red-400' : 'text-slate-900 dark:text-slate-100'}`}>
                {formatCurrency(fromWallet.balance - parsedAmount, settings.currency)}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-700 dark:text-slate-300">
              <span>رصيد {toWallet.name} بعد التحويل:</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(toWallet.balance + parsedAmount, settings.currency)}
              </span>
            </div>
          </div>
        )}

        {/* Note */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">ملاحظة (اختياري)</label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="مثال: سحب مصاريف كاش، تحويل لإنستاباي..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-blue-500 focus:bg-white placeholder:text-slate-400"
          />
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold rounded-2xl shadow-sm text-sm transition-all active:scale-[0.98]"
          >
            تنفيذ التحويل الآن
          </button>
        </div>
      </form>
    </Modal>
  );
};
