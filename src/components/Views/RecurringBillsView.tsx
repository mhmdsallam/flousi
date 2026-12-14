import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Trash2,
  Calendar,
  Wallet,
  Sparkles,
} from 'lucide-react';
import { formatCurrency, getBillStatus } from '../../utils/finance';
import { AddBillModal } from '../Modals/AddBillModal';

export const RecurringBillsView: React.FC = () => {
  const {
    recurringBills,
    wallets,
    settings,
    totalMonthlyBills,
    totalPaidBillsThisMonth,
    totalPendingBillsThisMonth,
    payBillManually,
    deleteRecurringBill,
    isPrivacyMode,
  } = useApp();

  const [isAddBillOpen, setIsAddBillOpen] = useState(false);

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Header & Summary Stats */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-sm transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4" />
                الالتزامات والفواتير الشهرية الثابتة
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalMonthlyBills, settings.currency, isPrivacyMode)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              إجمالي ما يلزمك دفعه شهرياً (إيجار، فواتير، اشتراكات، أقساط)
            </p>
          </div>

          <button
            onClick={() => setIsAddBillOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs transition-all active:scale-95 shadow-sm shadow-rose-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة التزام شهري</span>
          </button>
        </div>

        {/* Breakdown Stats Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/80">
          <div className="p-3 bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">تم سداده هذا الشهر</span>
            <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
              {formatCurrency(totalPaidBillsThisMonth, settings.currency, isPrivacyMode)}
            </span>
            <span className="text-[9px] text-slate-400 dark:text-slate-500 block mt-0.5">انتهت التزاماته</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">متبقي دفعه هذا الشهر</span>
            <span className="text-base font-black text-rose-600 dark:text-rose-400">
              {formatCurrency(totalPendingBillsThisMonth, settings.currency, isPrivacyMode)}
            </span>
            <span className="text-[9px] text-slate-400 dark:text-slate-500 block mt-0.5">في انتظار موعد السداد</span>
          </div>

          <div className="p-3 bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-2xl col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold">عدد الالتزامات</span>
            <span className="text-base font-black text-slate-900 dark:text-white">
              {recurringBills.length} التزامات
            </span>
            <span className="text-[9px] text-blue-600 dark:text-blue-400 block mt-0.5">مجدولة تلقائياً</span>
          </div>
        </div>
      </div>

      {/* 2. Bills List */}
      <div>
        <h3 className="text-sm font-black text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <span>قائمة الالتزامات والمواعيد المحددة</span>
          <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-full font-bold">
            {recurringBills.length}
          </span>
        </h3>

        {recurringBills.length === 0 ? (
          <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-center text-xs text-slate-400">
            لا توجد التزامات شهرية مسجلة حتى الآن. اضغط على "إضافة التزام شهري" لتحديد مواعيد دفع الإيجار والإنترنت والأقساط.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recurringBills.map((bill) => {
              const status = getBillStatus(bill);
              const wallet = wallets.find((w) => w.id === bill.walletId);

              return (
                <div
                  key={bill.id}
                  className={`rounded-3xl border transition-all p-4 sm:p-5 flex flex-col justify-between shadow-sm shadow-slate-200/50 dark:shadow-lg relative overflow-hidden ${
                    status.isPaidThisMonth
                      ? 'bg-white/80 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-800/80 opacity-90'
                      : 'bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-500/30 ring-1 ring-rose-500/10'
                  }`}
                >
                  {/* Subtle top indicator */}
                  <div
                    className={`absolute top-0 right-0 left-0 h-1 ${
                      status.isPaidThisMonth
                        ? 'bg-emerald-500'
                        : status.isDueToday
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                  />

                  <div>
                    {/* Header: Title and delete */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 px-2.5 py-0.5 rounded-full">
                            {bill.category}
                          </span>
                          <span className="text-[10px] font-bold text-slate-700 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                            يوم {bill.dueDay} من كل شهر
                          </span>
                        </div>
                        <h4 className="text-base font-black text-slate-900 dark:text-white mt-1.5">{bill.name}</h4>
                      </div>

                      <button
                        onClick={() => {
                          if (confirm(`هل أنت متأكد من حذف التزام "${bill.name}"؟`)) {
                            deleteRecurringBill(bill.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        title="حذف الالتزام"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Amount & Source Wallet Grid */}
                    <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-950/60 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800/60 mb-3 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">المبلغ المطلوب</span>
                        <span className="text-base font-black text-slate-900 dark:text-white">
                          {formatCurrency(bill.amount, settings.currency, isPrivacyMode)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-semibold">يخصم من محفظة</span>
                        <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300 truncate block">
                          {wallet?.name || 'البنك'}
                        </span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 block">
                          (رصيد: {formatCurrency(wallet?.balance || 0, settings.currency, isPrivacyMode)})
                        </span>
                      </div>
                    </div>

                    {/* Timing Status Badge */}
                    <div className="mb-3">
                      {status.isPaidThisMonth ? (
                        <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <span>تم سداد هذا الالتزام للشهر الحالي بنجاح!</span>
                        </div>
                      ) : status.isDueToday ? (
                        <div className="flex items-center gap-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold">
                          <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 animate-pulse" />
                          <span>موعد الاستحقاق هو اليوم!</span>
                        </div>
                      ) : status.isOverdue ? (
                        <div className="flex items-center gap-2 p-2 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300 text-xs font-bold">
                          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                          <span>تجاوز تاريخ السداد الشهري (مستحق الآن)</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium">
                          <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                          <span>
                            متبقي <strong className="text-slate-900 dark:text-white font-extrabold">{status.daysUntilDue} يوم</strong> على ميعاد الخصم
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Auto Deduct Setting Info */}
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                      <span>الخصم التلقائي:</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {bill.autoDeduct ? 'مفعل (يخصم تلقائياً في موعده)' : 'يدوي'}
                      </span>
                    </div>
                  </div>

                  {/* Manual Pay Button */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    {status.isPaidThisMonth ? (
                      <button
                        disabled
                        className="w-full py-2.5 px-3 bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-500" />
                        <span>تم السداد بالكامل لهذا الشهر</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => payBillManually(bill.id)}
                        className="w-full py-2.5 px-3 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 text-white font-black text-xs rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <Wallet className="w-4 h-4" />
                        <span>خصم ودفع الآن من {wallet?.name || 'المحفظة'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AddBillModal
        isOpen={isAddBillOpen}
        onClose={() => setIsAddBillOpen(false)}
      />
    </div>
  );
};
