import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  PieChart as PieChartIcon,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Lightbulb,
  Target,
  ArrowUpRight,
} from 'lucide-react';
import { formatCurrency } from '../../utils/finance';
import { EXPENSE_CATEGORIES } from '../../utils/constants';

export const AnalyticsView: React.FC = () => {
  const { transactions, settings, currentMonthExpenses, currentMonthIncome } = useApp();
  const [selectedMonth, setSelectedMonth] = useState<string>('current');

  // Group expenses by category for current month
  const categoryStats = useMemo(() => {
    const expenseTx = transactions.filter((t) => t.type === 'expense');
    const totals: Record<string, number> = {};

    expenseTx.forEach((tx) => {
      totals[tx.category] = (totals[tx.category] || 0) + Number(tx.amount || 0);
    });

    const total = Object.values(totals).reduce((sum, v) => sum + v, 0);

    const list = Object.entries(totals).map(([category, amount]) => {
      const catConfig = EXPENSE_CATEGORIES.find((c) => c.name === category);
      const percentage = total > 0 ? Math.round((amount / total) * 100) : 0;
      return {
        category,
        amount,
        percentage,
        color: catConfig?.color || '#94a3b8',
      };
    });

    // Sort by amount descending
    return list.sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const topCategory = categoryStats[0];

  // Calculate SVG Pie/Donut Chart slices
  const totalExpense = currentMonthExpenses || 1;
  let accumulatedAngle = 0;
  const slices = categoryStats.map((item) => {
    const angle = (item.amount / totalExpense) * 360;
    const startAngle = accumulatedAngle;
    accumulatedAngle += angle;
    return {
      ...item,
      startAngle,
      angle,
    };
  });

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Header */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-none flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>التقارير وتحليل المصاريف</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            تحليل نفقاتك الشهرية ومقارنة المصروفات بالدخل
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold border border-slate-200 dark:border-slate-700">الشهر الحالي</span>
        </div>
      </div>

      {/* 2. Key Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/40 dark:shadow-none">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">إجمالي ما صرفته هذا الشهر</span>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400">
            {formatCurrency(currentMonthExpenses, settings.currency)}
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
            معدل الصرف اليومي: {formatCurrency(Math.round(currentMonthExpenses / (new Date().getDate() || 1)), settings.currency)}/اليوم
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/40 dark:shadow-none">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">إجمالي الدخل هذا الشهر</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(currentMonthIncome, settings.currency)}
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
            مرتبات وأرباح شهادات بنكية
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/40 dark:shadow-none">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block mb-1">المتبقي من الراتب والدخل</span>
          <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
            {formatCurrency(currentMonthIncome - currentMonthExpenses, settings.currency)}
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block">
            {currentMonthIncome > 0
              ? `وفرت ${Math.max(0, Math.round(((currentMonthIncome - currentMonthExpenses) / currentMonthIncome) * 100))}% من دخلك!`
              : 'سجل دخلك لمتابعة الوفر'}
          </span>
        </div>
      </div>

      {/* 3. Category Breakdown & Visual Donut Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Visual Chart Card */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex flex-col items-center justify-center shadow-sm shadow-slate-200/40 dark:shadow-lg">
          <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4 self-start">
            توزيع المصاريف حسب الفئة
          </h3>

          {categoryStats.length === 0 ? (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-xs">
              لا توجد مصاريف مسجلة لهذا الشهر حتى الآن.
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {/* SVG Donut Chart */}
              <div className="relative w-48 h-48 my-2">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  {/* Background Track */}
                  <circle
                    cx="50"
                    cy="50"
                    r="38"
                    fill="transparent"
                    stroke="#e2e8f0"
                    className="dark:stroke-slate-800"
                    strokeWidth="14"
                  />
                  {/* Data Slices */}
                  {slices.map((slice, idx) => {
                    const circumference = 2 * Math.PI * 38;
                    const strokeDasharray = `${(slice.angle / 360) * circumference} ${circumference}`;
                    const strokeDashoffset = -((slice.startAngle / 360) * circumference);

                    return (
                      <circle
                        key={idx}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="transparent"
                        stroke={slice.color}
                        strokeWidth="14"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={strokeDashoffset}
                        className="transition-all duration-500 hover:opacity-80"
                      />
                    );
                  })}
                </svg>

                {/* Center Content in Donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">إجمالي الصرف</span>
                  <span className="text-xs font-black text-slate-900 dark:text-white">
                    {formatCurrency(currentMonthExpenses, settings.currency)}
                  </span>
                </div>
              </div>

              {/* Legend Badges */}
              <div className="flex flex-wrap justify-center gap-2 mt-4 max-w-sm">
                {categoryStats.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px]"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-bold text-slate-700 dark:text-slate-300">{item.category}</span>
                    <span className="text-slate-500 dark:text-slate-400 font-black">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Detailed Breakdown List with Progress Bars */}
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm shadow-slate-200/40 dark:shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">
              تفاصيل النفقات (من الأعلى إلى الأقل)
            </h3>

            {categoryStats.length === 0 ? (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-xs">
                سجل بعض المصاريف لمشاهدة التفاصيل هنا.
              </div>
            ) : (
              <div className="space-y-3.5">
                {categoryStats.map((item) => (
                  <div key={item.category} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-md"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="font-bold text-slate-800 dark:text-white">{item.category}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-slate-900 dark:text-slate-100">
                          {formatCurrency(item.amount, settings.currency)}
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
                          ({item.percentage}%)
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-slate-100 dark:bg-slate-950 rounded-full overflow-hidden border border-slate-200/80 dark:border-slate-800">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${item.percentage}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Smart Tip Banner */}
          {topCategory && (
            <div className="mt-5 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-500/30 rounded-2xl flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
              <Lightbulb className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-emerald-900 dark:text-white block">ملاحظة ذكية لإنفاقك:</span>
                <span>
                  أكثر ما تستهلك فيه أموالك حالياً هو <strong className="text-emerald-700 dark:text-emerald-400">{topCategory.category}</strong> (يمثل {topCategory.percentage}% من إجمالي مصاريفك). تقليل هذه الفئة بنسبة 15% سيوفر لك مبالغ إضافية شهرياً!
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
