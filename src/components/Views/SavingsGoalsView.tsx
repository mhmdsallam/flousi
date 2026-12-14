import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Target,
  Plus,
  TrendingUp,
  Trash2,
  Calendar,
  CheckCircle2,
  PiggyBank,
  ArrowDownLeft,
  ArrowUpRight,
} from 'lucide-react';
import { formatCurrency } from '../../utils/finance';
import { SavingsGoal } from '../../types';
import { Modal } from '../Common/Modal';

export const SavingsGoalsView: React.FC = () => {
  const {
    savingsGoals,
    wallets,
    settings,
    isPrivacyMode,
    addGoal,
    deleteGoal,
    contributeToGoal,
    withdrawFromGoal,
  } = useApp();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeGoalForAction, setActiveGoalForAction] = useState<{
    goal: SavingsGoal;
    action: 'deposit' | 'withdraw';
  } | null>(null);

  const [amount, setAmount] = useState('');
  const [selectedWalletId, setSelectedWalletId] = useState(wallets[0]?.id || '');

  // Add Goal Form State
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [color, setColor] = useState('#10b981');

  const totalTarget = savingsGoals.reduce((sum, g) => sum + (Number(g.targetAmount) || 0), 0);
  const totalSaved = savingsGoals.reduce((sum, g) => sum + (Number(g.savedAmount) || 0), 0);
  const overallProgress = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

  const colorPresets = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899', '#06b6d4'];

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetAmount);
    if (!title.trim() || isNaN(target) || target <= 0) {
      alert('يرجى كتابة اسم الهدف والمبلغ المطلوب بشكل صحيح');
      return;
    }

    addGoal({
      title: title.trim(),
      targetAmount: target,
      savedAmount: 0,
      deadline: deadline || undefined,
      color,
    });

    setTitle('');
    setTargetAmount('');
    setDeadline('');
    setIsAddModalOpen(false);
  };

  const handleGoalAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGoalForAction) return;
    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) return;

    if (activeGoalForAction.action === 'deposit') {
      contributeToGoal(activeGoalForAction.goal.id, amt, selectedWalletId);
    } else {
      withdrawFromGoal(activeGoalForAction.goal.id, amt, selectedWalletId);
    }

    setActiveGoalForAction(null);
    setAmount('');
  };

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Header & Summary Stats */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-4 h-4" />
                الحصالات وأهداف التوفير
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {formatCurrency(totalSaved, settings.currency, isPrivacyMode)}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              إجمالي ما ادخرته نحو أهدافك من أصل {formatCurrency(totalTarget, settings.currency, isPrivacyMode)}
            </p>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-all active:scale-95 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة هدف جديد</span>
          </button>
        </div>

        {/* Overall Progress */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 dark:text-slate-400">نسبة الإنجاز الكلية للأهداف:</span>
            <span className="font-extrabold text-emerald-600 dark:text-emerald-400">{overallProgress}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Goals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {savingsGoals.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white dark:bg-[#121721] rounded-3xl border border-slate-200/90 dark:border-white/[0.07] p-6 text-slate-500 dark:text-slate-400 text-xs shadow-xs">
            <PiggyBank className="w-8 h-8 mx-auto mb-2 text-slate-400 dark:text-slate-600" />
            <p>لا توجد أهداف توفير حالية. اضغط على الزر بالأعلى لإنشاء أول حصالة!</p>
          </div>
        ) : (
          savingsGoals.map((goal) => {
            const progress = Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100));
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const isCompleted = goal.savedAmount >= goal.targetAmount;

            return (
              <div
                key={goal.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/40 dark:shadow-none space-y-3.5 relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 font-bold shadow-sm"
                      style={{ backgroundColor: goal.color || '#10b981' }}
                    >
                      <PiggyBank className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-white">{goal.title}</h4>
                      {goal.deadline && (
                        <span className="text-[10px] text-slate-500 dark:text-slate-400 block mt-0.5">
                          الميعاد المستهدف: {goal.deadline}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isCompleted && (
                      <span className="text-[10px] bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/20">
                        مكتمل 100% ✓
                      </span>
                    )}
                    <button
                      onClick={() => {
                        if (confirm(`هل أنت متأكد من حذف هدف "${goal.title}"؟`)) {
                          deleteGoal(goal.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-rose-50 dark:hover:bg-white/[0.04] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">
                      تم تحويش: <strong className="text-slate-900 dark:text-white">{formatCurrency(goal.savedAmount, settings.currency, isPrivacyMode)}</strong>
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      الهدف: <strong className="text-slate-700 dark:text-slate-200">{formatCurrency(goal.targetAmount, settings.currency, isPrivacyMode)}</strong>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${progress}%`,
                        backgroundColor: goal.color || '#10b981',
                      }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                    <span>نسبة الإنجاز: {progress}%</span>
                    <span>متبقي: {formatCurrency(remaining, settings.currency, isPrivacyMode)}</span>
                  </div>
                </div>

                {/* Deposit / Withdraw Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 dark:border-white/[0.04]">
                  <button
                    onClick={() => setActiveGoalForAction({ goal, action: 'deposit' })}
                    className="py-2 px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-600/20 dark:hover:bg-emerald-600/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <ArrowDownLeft className="w-3.5 h-3.5" />
                    <span>تحويش وإيداع</span>
                  </button>
                  <button
                    onClick={() => setActiveGoalForAction({ goal, action: 'withdraw' })}
                    className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/[0.06] text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>سحب واسترداد</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. Add Goal Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="إنشاء هدف توفير وحصالة جديدة"
        subtitle="حدد هدفك والمبلغ المطلوب للوصول إليه"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">اسم الهدف</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: عمرة، موبايل جديد، مصيف، طوارئ..."
              className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                المبلغ المستهدف ({settings.currency})
              </label>
              <input
                type="number"
                step="any"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                placeholder="40000"
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                الميعاد المستهدف (اختياري)
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none text-right"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">لون الحصالة المميز</label>
            <div className="flex items-center gap-2">
              {colorPresets.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-xl transition-transform ${
                    color === c ? 'scale-125 ring-2 ring-slate-900 dark:ring-white ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-all active:scale-95 shadow-sm"
          >
            إنشاء الحصالة
          </button>
        </form>
      </Modal>

      {/* 4. Deposit / Withdraw Modal */}
      {activeGoalForAction && (
        <Modal
          isOpen={!!activeGoalForAction}
          onClose={() => setActiveGoalForAction(null)}
          title={
            activeGoalForAction.action === 'deposit'
              ? `إيداع وتحويش في "${activeGoalForAction.goal.title}"`
              : `سحب واسترداد من "${activeGoalForAction.goal.title}"`
          }
          subtitle={
            activeGoalForAction.action === 'deposit'
              ? `المحفوظ حالياً: ${formatCurrency(activeGoalForAction.goal.savedAmount, settings.currency)}`
              : `المتاح للسحب: ${formatCurrency(activeGoalForAction.goal.savedAmount, settings.currency)}`
          }
        >
          <form onSubmit={handleGoalAction} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                المبلغ ({settings.currency})
              </label>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1000"
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] focus:border-emerald-500 rounded-2xl px-3.5 py-2.5 text-base font-black text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                {activeGoalForAction.action === 'deposit'
                  ? 'خصم المبلغ من محفظة:'
                  : 'إيداع المبلغ المسترد في محفظة:'}
              </label>
              <select
                value={selectedWalletId}
                onChange={(e) => setSelectedWalletId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-2xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:bg-white dark:focus:bg-[#0d1117] outline-none"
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
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs transition-all active:scale-95 shadow-sm"
            >
              تأكيد العملية
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
};
