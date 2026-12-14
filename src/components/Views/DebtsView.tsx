import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Users,
  Plus,
  ArrowDownLeft,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Trash2,
  DollarSign,
  UserCheck,
  Building,
} from 'lucide-react';
import { formatCurrency, formatArabicDate } from '../../utils/finance';
import { DebtRecord, DebtType } from '../../types';
import { Modal } from '../Common/Modal';

export const DebtsView: React.FC = () => {
  const {
    debts,
    wallets,
    settings,
    isPrivacyMode,
    addDebt,
    deleteDebt,
    recordDebtPayment,
    totalDebtsOwedToMe,
    totalDebtsIOwe,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<DebtType>('owed_to_me');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [payingDebt, setPayingDebt] = useState<DebtRecord | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payWalletId, setPayWalletId] = useState(wallets[0]?.id || '');

  // Form State
  const [formType, setFormType] = useState<DebtType>('owed_to_me');
  const [formPerson, setFormPerson] = useState('');
  const [formTotalAmount, setFormTotalAmount] = useState('');
  const [formDueDate, setFormDueDate] = useState('');
  const [formNotes, setFormNotes] = useState('');
  // Gameya specific
  const [formGameyaMonths, setFormGameyaMonths] = useState('10');
  const [formGameyaPayoutMonth, setFormGameyaPayoutMonth] = useState('4');

  const filteredDebts = debts.filter((d) => d.type === activeSubTab);

  const handleOpenAdd = (type: DebtType) => {
    setFormType(type);
    setIsAddModalOpen(true);
  };

  const handleCreateDebt = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(formTotalAmount);
    if (!formPerson.trim() || isNaN(amount) || amount <= 0) {
      alert('يرجى ملء البيانات بشكل صحيح');
      return;
    }

    addDebt({
      type: formType,
      personOrGroup: formPerson.trim(),
      totalAmount: amount,
      paidAmount: 0,
      dueDate: formDueDate || undefined,
      status: 'active',
      notes: formNotes.trim() || undefined,
      gameyaTotalMonths: formType === 'gameya' ? parseInt(formGameyaMonths) || 10 : undefined,
      gameyaPayoutMonth: formType === 'gameya' ? formGameyaPayoutMonth : undefined,
      gameyaMonthlyAmount: formType === 'gameya' ? Math.round(amount / (parseInt(formGameyaMonths) || 10)) : undefined,
    });

    // Reset Form
    setFormPerson('');
    setFormTotalAmount('');
    setFormDueDate('');
    setFormNotes('');
    setIsAddModalOpen(false);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingDebt) return;
    const amt = parseFloat(payAmount);
    if (isNaN(amt) || amt <= 0) return;

    recordDebtPayment(payingDebt.id, amt, payWalletId);
    setPayingDebt(null);
    setPayAmount('');
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Header & Quick Summary */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-sm transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Users className="w-4 h-4" />
                سجل الديون والجمعيات الشهرية
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              متابعة الفلوس اللي ليك واللي عليك
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              إدارة السلف، المستحقات عند المعارف، والجمعيات الشهرية في مكان واحد
            </p>
          </div>

          <button
            onClick={() => handleOpenAdd(activeSubTab)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all active:scale-95 shadow-sm shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4" />
            <span>
              {activeSubTab === 'owed_to_me'
                ? 'تسجيل سلفة لشخص'
                : activeSubTab === 'i_owe'
                ? 'تسجيل دين عليا'
                : 'تسجيل جمعية جديدة'}
            </span>
          </button>
        </div>

        {/* Breakdown KPI Cards */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
          <div className="p-3.5 bg-slate-50 dark:bg-[#181f2c] border border-slate-200/80 dark:border-white/[0.04] rounded-2xl">
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 block font-semibold mb-1 flex items-center gap-1">
              <ArrowDownLeft className="w-3.5 h-3.5" />
              فلوس ليا عند الناس (مستحقات)
            </span>
            <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalDebtsOwedToMe, settings.currency, isPrivacyMode)}
            </span>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-[#181f2c] border border-slate-200/80 dark:border-white/[0.04] rounded-2xl">
            <span className="text-[11px] text-rose-600 dark:text-rose-400 block font-semibold mb-1 flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" />
              فلوس عليا للناس والجمعيات
            </span>
            <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalDebtsIOwe, settings.currency, isPrivacyMode)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Sub Tabs Navigation */}
      <div className="flex items-center gap-2 bg-slate-100 dark:bg-[#121721] p-1.5 rounded-2xl border border-slate-200/80 dark:border-white/[0.07] transition-colors">
        <button
          onClick={() => setActiveSubTab('owed_to_me')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'owed_to_me'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          فلوس ليا ({debts.filter((d) => d.type === 'owed_to_me' && d.status === 'active').length})
        </button>
        <button
          onClick={() => setActiveSubTab('i_owe')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'i_owe'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          فلوس عليا ({debts.filter((d) => d.type === 'i_owe' && d.status === 'active').length})
        </button>
        <button
          onClick={() => setActiveSubTab('gameya')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'gameya'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          الجمعيات ({debts.filter((d) => d.type === 'gameya' && d.status === 'active').length})
        </button>
      </div>

      {/* 3. Debts List */}
      <div className="space-y-3">
        {filteredDebts.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-[#121721] rounded-3xl border border-slate-200/90 dark:border-white/[0.07] p-6 text-slate-400 dark:text-slate-500 text-xs shadow-sm">
            <Users className="w-8 h-8 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
            <p>لا توجد سجلات مسجلة في هذا القسم حتى الآن.</p>
          </div>
        ) : (
          filteredDebts.map((item) => {
            const remaining = Math.max(0, item.totalAmount - item.paidAmount);
            const progress = Math.min(100, Math.round((item.paidAmount / item.totalAmount) * 100));
            const isSettled = item.status === 'settled' || remaining === 0;

            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-sm space-y-3 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold ${
                        item.type === 'owed_to_me'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : item.type === 'i_owe'
                          ? 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                          : 'bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400'
                      }`}
                    >
                      {item.type === 'gameya' ? (
                        <Building className="w-5 h-5" />
                      ) : (
                        <UserCheck className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">{item.personOrGroup}</h4>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        <span>بتاريخ {formatArabicDate(item.createdAt)}</span>
                        {item.dueDate && <span>• الميعاد المتوقع: {item.dueDate}</span>}
                        {item.type === 'gameya' && (
                          <span>• قبض شهر: {item.gameyaPayoutMonth}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {isSettled ? (
                      <span className="text-[10px] bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20">
                        تمت التسوية بالكامل ✓
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          setPayingDebt(item);
                          setPayAmount(remaining.toString());
                        }}
                        className="px-3 py-1 bg-emerald-50 dark:bg-emerald-600/20 hover:bg-emerald-100 dark:hover:bg-emerald-600/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold rounded-xl border border-emerald-200 dark:border-emerald-500/30 transition-all active:scale-95"
                      >
                        {item.type === 'owed_to_me' ? 'تحصيل دفعة' : 'سداد دفعة'}
                      </button>
                    )}

                    <button
                      onClick={() => {
                        if (confirm('هل أنت متأكد من حذف هذا السجل؟')) {
                          deleteDebt(item.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">
                      المسدد: <strong className="text-slate-900 dark:text-white">{formatCurrency(item.paidAmount, settings.currency, isPrivacyMode)}</strong>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      المتبقي: <strong className={item.type === 'owed_to_me' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{formatCurrency(remaining, settings.currency, isPrivacyMode)}</strong>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 rounded-full ${
                        item.type === 'owed_to_me' ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {item.notes && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#181f2c] p-2.5 rounded-xl border border-slate-200/80 dark:border-white/[0.03]">
                    {item.notes}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 4. Add Debt / Gameya Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={
          formType === 'owed_to_me'
            ? 'تسجيل سلفة لشخص (فلوس ليا)'
            : formType === 'i_owe'
            ? 'تسجيل دين عليا لشخص'
            : 'تسجيل اشتراك في جمعية شهرية'
        }
        subtitle="سجل المبلغ والميعاد لمتابعة السداد التلقائي واليدوي"
      >
        <form onSubmit={handleCreateDebt} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {formType === 'gameya' ? 'اسم الجمعية أو المسئول عنها' : 'اسم الشخص'}
            </label>
            <input
              type="text"
              value={formPerson}
              onChange={(e) => setFormPerson(e.target.value)}
              placeholder="مثلاً: محمد علي، جمعية الشغل..."
              className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {formType === 'gameya' ? 'إجمالي مبلغ القبض' : 'المبلغ الكلي'}
              </label>
              <input
                type="number"
                step="any"
                value={formTotalAmount}
                onChange={(e) => setFormTotalAmount(e.target.value)}
                placeholder="20000"
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                ميعاد السداد المتوقع
              </label>
              <input
                type="date"
                value={formDueDate}
                onChange={(e) => setFormDueDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none text-right"
              />
            </div>
          </div>

          {formType === 'gameya' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  عدد شهور الجمعية
                </label>
                <input
                  type="number"
                  value={formGameyaMonths}
                  onChange={(e) => setFormGameyaMonths(e.target.value)}
                  placeholder="10"
                  className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  دورك في القبض (شهر كام)
                </label>
                <input
                  type="text"
                  value={formGameyaPayoutMonth}
                  onChange={(e) => setFormGameyaPayoutMonth(e.target.value)}
                  placeholder="مثلاً: شهر 5"
                  className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              ملاحظات إضافية (اختياري)
            </label>
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="مثلاً: سلفة سفر، مصاريف..."
              className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-all active:scale-95 shadow-sm shadow-emerald-600/20"
          >
            حفظ المعاملة
          </button>
        </form>
      </Modal>

      {/* 5. Payment Modal */}
      {payingDebt && (
        <Modal
          isOpen={!!payingDebt}
          onClose={() => setPayingDebt(null)}
          title={`تسجيل سداد لـ ${payingDebt.personOrGroup}`}
          subtitle={`المتبقي الإجمالي: ${formatCurrency(payingDebt.totalAmount - payingDebt.paidAmount, settings.currency)}`}
        >
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                مبلغ الدفعة الحالية ({settings.currency})
              </label>
              <input
                type="number"
                step="any"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-base font-black text-slate-900 dark:text-white outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {payingDebt.type === 'owed_to_me' ? 'إيداع المبلغ في محفظة:' : 'خصم المبلغ من محفظة:'}
              </label>
              <select
                value={payWalletId}
                onChange={(e) => setPayWalletId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white outline-none"
              >
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} (رصيد: {formatCurrency(w.balance, settings.currency)})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-all active:scale-95 shadow-sm shadow-emerald-600/20"
            >
              تأكيد وتسجيل السداد
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};
