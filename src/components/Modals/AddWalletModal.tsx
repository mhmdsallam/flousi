import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../Common/Modal';
import { WalletType } from '../../types';
import { IconRenderer } from '../Common/IconRenderer';

export const AddWalletModal: React.FC = () => {
  const { isAddWalletModalOpen, setIsAddWalletModalOpen, addWallet, settings } = useApp();

  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('bank');
  const [balance, setBalance] = useState('0');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [color, setColor] = useState('#10b981');
  const [iconName, setIconName] = useState('Building2');

  const colorOptions = [
    '#10b981', // emerald
    '#8b5cf6', // purple
    '#3b82f6', // blue
    '#f59e0b', // amber
    '#ef4444', // red
    '#06b6d4', // cyan
    '#ec4899', // pink
    '#64748b', // slate
  ];

  const iconOptions = [
    { name: 'Banknote', label: 'كاش' },
    { name: 'Zap', label: 'إنستاباي' },
    { name: 'Building2', label: 'بنك' },
    { name: 'Smartphone', label: 'محفظة موبايل' },
    { name: 'CreditCard', label: 'بطاقة' },
    { name: 'Coins', label: 'عملات' },
    { name: 'PiggyBank', label: 'حصالة' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('يرجى إدخال اسم المحفظة');
      return;
    }

    addWallet({
      name: name.trim(),
      type,
      balance: parseFloat(balance) || 0,
      bankName: bankName.trim() || undefined,
      accountNumber: accountNumber.trim() || undefined,
      color,
      iconName,
    });

    setName('');
    setBalance('0');
    setIsAddWalletModalOpen(false);
  };

  const handleTypeSelect = (selectedType: WalletType) => {
    setType(selectedType);
    if (selectedType === 'cash') {
      setIconName('Banknote');
      setColor('#10b981');
    } else if (selectedType === 'instapay') {
      setIconName('Zap');
      setColor('#8b5cf6');
    } else if (selectedType === 'bank') {
      setIconName('Building2');
      setColor('#3b82f6');
    } else if (selectedType === 'vodafone_cash') {
      setIconName('Smartphone');
      setColor('#ef4444');
    }
  };

  return (
    <Modal
      isOpen={isAddWalletModalOpen}
      onClose={() => setIsAddWalletModalOpen(false)}
      title="إضافة محفظة أو حساب جديد"
      subtitle="أضف كاش، حساب بنكي، إنستاباي، أو محفظة إلكترونية لمتابعة رصيدها"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Wallet Type */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">نوع الحساب / المحفظة</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'cash', label: '💵 كاش بالجيب' },
              { id: 'instapay', label: '⚡ إنستاباي' },
              { id: 'bank', label: '🏦 حساب بنكي' },
              { id: 'vodafone_cash', label: '📱 محفظة ذكية' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleTypeSelect(t.id as WalletType)}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-center ${
                  type === t.id
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-white shadow-xs'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">اسم المحفظة</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثلاً: بنك CIB، محفظة اتصالات كاش، كاش البيت..."
            className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:bg-white"
            required
          />
        </div>

        {/* Opening Balance */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            الرصيد الافتتاحي الحالي ({settings.currency})
          </label>
          <div className="flex items-center bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 focus-within:border-emerald-500 rounded-2xl px-4 py-3 transition-colors focus-within:bg-white">
            <input
              type="number"
              step="any"
              inputMode="decimal"
              dir="ltr"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              onFocus={(e) => e.target.select()}
              onClick={(e) => (e.target as HTMLInputElement).select()}
              placeholder="0.00"
              className="flex-1 min-w-0 bg-transparent text-xl font-black text-slate-900 dark:text-white text-left tracking-wider outline-none"
              required
            />
            <span className="text-sm font-bold text-slate-400 shrink-0 ml-2 pointer-events-none select-none">
              {settings.currency}
            </span>
          </div>
        </div>

        {/* Bank Details if Type is Bank */}
        {type === 'bank' && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">اسم البنك (اختياري)</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="الأهلي، مصر، CIB..."
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">آخر 4 أرقام من الحساب</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="مثلاً: 4128"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>
        )}

        {/* Icon & Color Selection */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">أيقونة المحفظة</label>
            <div className="flex flex-wrap gap-2">
              {iconOptions.map((ico) => (
                <button
                  key={ico.name}
                  type="button"
                  onClick={() => setIconName(ico.name)}
                  className={`p-2 rounded-xl border transition-all ${
                    iconName === ico.name
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 hover:bg-slate-100'
                  }`}
                  title={ico.label}
                >
                  <IconRenderer name={ico.name} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">لون التمييز</label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    color === c ? 'scale-110 border-slate-900 dark:border-white shadow-md' : 'border-transparent opacity-70'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold rounded-2xl shadow-sm text-sm transition-all active:scale-[0.98]"
          >
            إضافة المحفظة
          </button>
        </div>
      </form>
    </Modal>
  );
};
