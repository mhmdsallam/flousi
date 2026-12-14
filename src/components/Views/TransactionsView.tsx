import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Receipt,
  Search,
  Filter,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  Trash2,
  Edit2,
  Calendar,
  Printer,
  FileSpreadsheet,
} from 'lucide-react';
import { formatCurrency, formatArabicDate } from '../../utils/finance';

export const TransactionsView: React.FC = () => {
  const {
    transactions,
    wallets,
    settings,
    setIsAddTxModalOpen,
    deleteTransaction,
    openEditTxModal,
    isPrivacyMode,
    exportStatementCSV,
    printStatement,
  } = useApp();

  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income' | 'transfer'>('all');
  const [walletFilter, setWalletFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      // Type filter
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;

      // Wallet filter
      if (walletFilter !== 'all') {
        if (tx.walletId !== walletFilter && tx.toWalletId !== walletFilter) return false;
      }

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const catMatch = tx.category.toLowerCase().includes(query);
        const noteMatch = tx.note ? tx.note.toLowerCase().includes(query) : false;
        if (!catMatch && !noteMatch) return false;
      }

      return true;
    });
  }, [transactions, typeFilter, walletFilter, searchQuery]);

  // Totals for filtered view
  const filteredExpenseTotal = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [filteredTransactions]);

  const filteredIncomeTotal = useMemo(() => {
    return filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  }, [filteredTransactions]);

  return (
    <div className="space-y-4 pb-20 md:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-sm transition-colors">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>سجل المعاملات والعمليات</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            تتبع أين ذهبت أموالك بالتاريخ والمحفظة والتصنيف بدقة متناهية
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => printStatement()}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs transition-all border border-slate-200 dark:border-white/[0.08]"
            title="طباعة أو حفظ كشف حساب شهري PDF"
          >
            <Printer className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>طباعة كشف حساب (PDF)</span>
          </button>
          <button
            onClick={() => exportStatementCSV()}
            className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs transition-all border border-slate-200 dark:border-white/[0.08]"
            title="تصدير كشف العمليات إلى Excel بصيغة CSV"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>تصدير Excel</span>
          </button>
          <button
            onClick={() => setIsAddTxModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all active:scale-95 shadow-sm shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل عملية</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm space-y-3 transition-colors">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث في العمليات أو الملاحظات (طعام، وقود، فواتير...)"
            className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-xl pr-10 pl-3 py-2 text-xs font-medium text-slate-900 dark:text-white outline-none focus:border-emerald-500 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Type filters */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-[#0d1117] p-1 rounded-xl border border-slate-200/80 dark:border-white/[0.06]">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'expense', label: 'مصاريف' },
              { id: 'income', label: 'دخل' },
              { id: 'transfer', label: 'تحويلات' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setTypeFilter(f.id as any)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  typeFilter === f.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-black'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Wallet dropdown filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-bold hidden sm:inline">المحفظة:</span>
            <select
              value={walletFilter}
              onChange={(e) => setWalletFilter(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-300 text-xs font-bold rounded-xl px-2.5 py-1.5 outline-none focus:border-emerald-500 transition-colors"
            >
              <option value="all">كل المحافظ</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filtered stats banner */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/60 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-500 dark:text-slate-400">
              إجمالي المصروف: <strong className="text-rose-600 dark:text-rose-400 font-bold">{formatCurrency(filteredExpenseTotal, settings.currency, isPrivacyMode)}</strong>
            </span>
            <span className="text-slate-500 dark:text-slate-400">
              إجمالي الدخل: <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{formatCurrency(filteredIncomeTotal, settings.currency, isPrivacyMode)}</strong>
            </span>
          </div>
          <span className="text-slate-400 dark:text-slate-500 text-[11px] font-semibold">{filteredTransactions.length} عملية</span>
        </div>
      </div>

      {/* Transactions List */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm shadow-slate-200/50 dark:shadow-lg transition-colors">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-xs">
            لا توجد عمليات تطابق البحث أو الفلتر المحدد.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredTransactions.map((tx) => {
              const wallet = wallets.find((w) => w.id === tx.walletId);
              const toWallet = tx.toWalletId ? wallets.find((w) => w.id === tx.toWalletId) : null;
              const isExpense = tx.type === 'expense';
              const isIncome = tx.type === 'income';
              const isTransfer = tx.type === 'transfer';

              return (
                <div key={tx.id} className="py-3.5 flex items-center justify-between gap-3 group overflow-hidden">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        isExpense
                          ? 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                          : isIncome
                          ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                      }`}
                    >
                      {isExpense && <ArrowUpRight className="w-5 h-5" />}
                      {isIncome && <ArrowDownLeft className="w-5 h-5" />}
                      {isTransfer && <ArrowLeftRight className="w-5 h-5" />}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-slate-900 dark:text-white truncate">{tx.category}</span>
                        {tx.isAutoGenerated && (
                          <span className="text-[9px] bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold px-1.5 py-0.2 rounded border border-amber-500/30 shrink-0">
                            تلقائي
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                          {isTransfer
                            ? `من ${wallet?.name || 'محفظة'} إلى ${toWallet?.name || 'محفظة'}`
                            : wallet?.name || 'محفظة'}
                        </span>
                        <span className="shrink-0">•</span>
                        <span className="shrink-0">{formatArabicDate(tx.date)}</span>
                        {tx.note && (
                          <>
                            <span className="shrink-0">•</span>
                            <span className="text-slate-600 dark:text-slate-300 italic truncate">{tx.note}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <div className="text-left whitespace-nowrap">
                      <span
                        className={`text-sm font-black whitespace-nowrap ${
                          isExpense
                            ? 'text-rose-600 dark:text-rose-400'
                            : isIncome
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {isExpense ? '- ' : isIncome ? '+ ' : ''}
                        {formatCurrency(tx.amount, settings.currency, isPrivacyMode)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditTxModal(tx)}
                        className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors opacity-90 sm:opacity-0 group-hover:opacity-100"
                        title="تعديل العملية"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('هل تريد حذف هذه العملية وإلغاء أثرها من رصيد المحفظة؟')) {
                            deleteTransaction(tx.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:text-slate-500 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors opacity-90 sm:opacity-0 group-hover:opacity-100"
                        title="حذف العملية"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
