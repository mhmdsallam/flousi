import { Certificate, PayoutFrequency } from '../types';

/**
 * Format numbers as formatted currency (e.g. 15,250.50 ج.م)
 */
export const formatCurrency = (
  amount: number,
  currency: string = 'ج.م',
  isPrivate: boolean = false
): string => {
  if (isPrivate) return `•••••• ${currency}`;
  if (isNaN(amount)) return `0 ${currency}`;
  const formatted = new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(amount);
  return `${formatted} ${currency}`;
};

/**
 * Standard number formatting without currency
 */
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(num);
};

/**
 * Calculate certificate earnings
 */
export const calculateCertificateYield = (cert: {
  principalAmount: number;
  annualRate: number;
  payoutFrequency: PayoutFrequency;
  durationMonths: number;
}) => {
  const principal = Number(cert.principalAmount) || 0;
  const rate = Number(cert.annualRate) || 0; // in %
  const durationMonths = Number(cert.durationMonths) || 12;

  // Annual return
  const annualReturn = principal * (rate / 100);

  // Normalized monthly equivalent
  const monthlyEquivalent = annualReturn / 12;

  // Actual periodic payout depending on frequency
  let payoutPerCycle = monthlyEquivalent;
  let cycleName = 'شهرياً';

  switch (cert.payoutFrequency) {
    case 'monthly':
      payoutPerCycle = annualReturn / 12;
      cycleName = 'شهرياً';
      break;
    case 'quarterly':
      payoutPerCycle = annualReturn / 4;
      cycleName = 'كل 3 شهور (ربع سنوي)';
      break;
    case 'semi_annually':
      payoutPerCycle = annualReturn / 2;
      cycleName = 'كل 6 شهور (نصف سنوي)';
      break;
    case 'annually':
      payoutPerCycle = annualReturn;
      cycleName = 'سنوياً';
      break;
    case 'at_maturity':
      payoutPerCycle = annualReturn * (durationMonths / 12);
      cycleName = 'في نهاية المدة';
      break;
  }

  // Total return over the full duration
  const totalDurationReturn = annualReturn * (durationMonths / 12);
  const totalAtMaturity = principal + totalDurationReturn;

  return {
    annualReturn,
    monthlyEquivalent,
    payoutPerCycle,
    cycleName,
    totalDurationReturn,
    totalAtMaturity,
  };
};

/**
 * Calculate days remaining until next salary
 */
export const getSalaryCountdown = (payDay: number) => {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();
  const currentDay = now.getDate();

  let targetDate = new Date(currentYear, currentMonth, payDay);

  // If today has already passed the payDay, target is next month
  if (currentDay > payDay) {
    targetDate = new Date(currentYear, currentMonth + 1, payDay);
  }

  // Calculate difference in days
  const diffTime = targetDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const isToday = currentDay === payDay;

  return {
    daysRemaining: Math.max(0, diffDays),
    isToday,
    targetDate,
    targetFormatted: targetDate.toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
};

/**
 * Format date for transactions
 */
export const formatArabicDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();

  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear();

  const timeStr = date.toLocaleTimeString('ar-EG', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isToday) return `اليوم، ${timeStr}`;
  if (isYesterday) return `أمس، ${timeStr}`;

  return date.toLocaleDateString('ar-EG', {
    day: 'numeric',
    month: 'short',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  }) + ` - ${timeStr}`;
};

/**
 * Get current Month in YYYY-MM format
 */
export const getCurrentMonthKey = (): string => {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${d.getFullYear()}-${month}`;
};

/**
 * Helper to compute status for recurring bills
 */
export const getBillStatus = (bill: {
  dueDay: number;
  lastPaidMonth?: string;
}) => {
  const currentMonth = getCurrentMonthKey();
  const isPaidThisMonth = bill.lastPaidMonth === currentMonth;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonthIdx = now.getMonth();
  const currentDay = now.getDate();

  const isDueToday = currentDay === bill.dueDay;
  const isOverdue = !isPaidThisMonth && currentDay > bill.dueDay;

  let targetDate = new Date(currentYear, currentMonthIdx, bill.dueDay);
  if (currentDay > bill.dueDay) {
    targetDate = new Date(currentYear, currentMonthIdx + 1, bill.dueDay);
  }

  const diffTime = targetDate.getTime() - now.getTime();
  const daysUntilDue = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  return {
    isPaidThisMonth,
    isDueToday,
    isOverdue,
    daysUntilDue,
    targetDateFormatted: targetDate.toLocaleDateString('ar-EG', {
      day: 'numeric',
      month: 'long',
    }),
  };
};
