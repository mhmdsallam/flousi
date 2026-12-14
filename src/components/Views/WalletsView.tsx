import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Wallet as WalletIcon,
  Plus,
  ArrowLeftRight,
  TrendingDown,
  TrendingUp,
  Edit2,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import { formatCurrency, formatArabicDate } from '../../utils/finance';
import { IconRenderer } from '../Common/IconRenderer';

export const WalletsView: React.FC = () => {
  const {
    wallets,
    transactions,
    settings,
    totalLiquidBalance,
    setIsAddWalletModalOpen,
    setIsTransferModalOpen,
    updateWallet,
    deleteWallet,
    openEditTxModal,
    isPrivacyMode,
  } = useApp();

  const [selectedWalletId, setSelectedWalletId] = useState<string>(wallets[0]?.id || '');
  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [editBalance, setEditBalance] = useState<string>('');

  const selectedWallet = wallets.find((w) => w.id === selectedWalletId) || wallets[0];

  // Transactions involving this wallet
  const walletTransactions = transactions.filter(
    (t) => t.walletId === selectedWallet?.id || t.toWalletId === selectedWallet?.id
  );

  const startEditBalance = (walletId: string, currentBalance: number) => {
    setEditingWalletId(walletId);
    setEditBalance(currentBalance.toString());
  };

  const saveEditBalance = (walletId: string) => {
    const val = parseFloat(editBalance);
    if (!isNaN(val)) {
      updateWallet(walletId, { balance: val });
    }
    setEditingWalletId(null);
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* Header and Total */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-sm transition-colors">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <WalletIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>إدارة المحافظ والحسابات</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            إجمالي السيولة المتاحة: <strong className="text-emerald-600 dark:text-emerald-400 font-extrabold">{formatCurrency(totalLiquidBalance, settings.currency, isPrivacyMode)}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsTransferModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span>تحويل بين المحافظ</span>
          </button>
          <button
            onClick={() => setIsAddWalletModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>محفظة جديدة</span>
          </button>
        </div>
      </div>

      {/* Wallets Cards List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {wallets.map((wallet) => {
          const isSelected = selectedWallet?.id === wallet.id;
          const isEditing = editingWalletId === wallet.id;

          return (
            <div
              key={wallet.id}
              onClick={() => setSelectedWalletId(wallet.id)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                  : 'bg-white/90 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-sm"
                    style={{ backgroundColor: wallet.color }}
                  >
                    <IconRenderer name={wallet.iconName} className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[120px]">{wallet.name}</h3>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">
                      {wallet.type === 'bank'
                        ? wallet.accountNumber || 'حساب بنكي'
                        : wallet.type === 'instapay'
                        ? 'إنستاباي InstaPay'
                        : wallet.type === 'cash'
                        ? 'كاش نقدي'
                        : 'محفظة ذكية'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => startEditBalance(wallet.id, wallet.balance)}
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="تعديل الرصيد"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {wallets.length > 1 && (
                    <button
                      onClick={() => {
                        if (confirm(`هل أنت متأكد من حذف محفظة "${wallet.name}"؟`)) {
                          deleteWallet(wallet.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="حذف المحفظة"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-medium">الرصيد الفعلي</span>
                {isEditing ? (
                  <div className="flex items-center gap-1 mt-1" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="number"
                      step="any"
                      dir="ltr"
                      value={editBalance}
                      onChange={(e) => setEditBalance(e.target.value)}
                      onFocus={(e) => e.target.select()}
                      onClick={(e) => (e.target as HTMLInputElement).select()}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-emerald-500 rounded-xl px-2 py-1 text-sm font-bold text-slate-900 dark:text-white text-left outline-none"
                      autoFocus
                    />
                    <button
                      onClick={() => saveEditBalance(wallet.id)}
                      className="p-1.5 bg-emerald-600 text-white rounded-lg"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setEditingWalletId(null)}
                      className="p-1.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                    {formatCurrency(wallet.balance, settings.currency, isPrivacyMode)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Wallet Details & Activity */}
      {selectedWallet && (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 sm:p-5 shadow-sm shadow-slate-200/50 dark:shadow-lg transition-colors">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                حركات ومعاملات: {selectedWallet.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                سجل العمليات التي تمت من أو إلى هذه المحفظة
              </p>
            </div>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-xl">
              {walletTransactions.length} حركة
            </span>
          </div>

          {walletTransactions.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs">
              لا توجد عمليات مسجلة لهذه المحفظة بعد.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {walletTransactions.map((tx) => {
                const isDeduction = tx.walletId === selectedWallet.id && tx.type !== 'income';
                const isIncomeOrInwardTransfer =
                  tx.type === 'income' || (tx.type === 'transfer' && tx.toWalletId === selectedWallet.id);

                return (
                  <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 ${
                          isIncomeOrInwardTransfer
                            ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                            : 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                        }`}
                      >
                        {isIncomeOrInwardTransfer ? (
                          <TrendingUp className="w-4 h-4" />
                        ) : (
                          <TrendingDown className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900 dark:text-white">{tx.category}</div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          {formatArabicDate(tx.date)}
                          {tx.note && ` • ${tx.note}`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-left">
                        <span
                          className={`text-sm font-black ${
                            isIncomeOrInwardTransfer ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isIncomeOrInwardTransfer ? '+' : '-'}
                          {formatCurrency(tx.amount, settings.currency, isPrivacyMode)}
                        </span>
                      </div>
                      <button
                        onClick={() => openEditTxModal(tx)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="تعديل العملية"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
