import { TransactionType, WalletType } from '../types';

export interface ParsedTransactionResult {
  isFinancial: boolean;
  type: TransactionType;
  amount: number;
  walletType: WalletType;
  detectedBank?: string;
  sourceApp?: string;
  category: string;
  extractedBalance?: number;
  note: string;
  rawText: string;
}

/**
 * Clean text: normalize Arabic characters, remove commas in numbers (e.g. 1,500.00 -> 1500.00)
 */
export const cleanMessageText = (text: string): string => {
  return text
    .replace(/[\u064B-\u065F]/g, '') // remove Arabic tashkeel
    .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d).toString()) // convert Arabic numbers to English
    .trim();
};

/**
 * Intelligent Egyptian Bank / Wallet / InstaPay SMS & Notification Parser
 */
export const parseFinancialMessage = (rawText: string, senderOrApp?: string): ParsedTransactionResult => {
  const text = cleanMessageText(rawText);
  const lower = text.toLowerCase();
  const senderLower = (senderOrApp || '').toLowerCase();

  let isFinancial = false;
  let type: TransactionType = 'expense';
  let amount = 0;
  let walletType: WalletType = 'bank';
  let detectedBank: string | undefined = undefined;
  let sourceApp: string | undefined = undefined;
  let category = 'مصاريف أخرى';
  let extractedBalance: number | undefined = undefined;
  let note = '';

  // 1. Detect Source / Wallet Type
  if (
    lower.includes('instapay') ||
    lower.includes('انستاباي') ||
    lower.includes('إنستاباي') ||
    senderLower.includes('instapay')
  ) {
    walletType = 'instapay';
    sourceApp = 'InstaPay';
  } else if (
    lower.includes('vf-cash') ||
    lower.includes('vodafone') ||
    lower.includes('فودافون كاش') ||
    lower.includes('ڤودافون') ||
    senderLower.includes('vf-cash') ||
    senderLower.includes('vodafone')
  ) {
    walletType = 'vodafone_cash';
    sourceApp = 'Vodafone Cash';
  } else if (
    lower.includes('nbe') ||
    lower.includes('الأهلي') ||
    lower.includes('الاهلي') ||
    senderLower.includes('nbe')
  ) {
    walletType = 'bank';
    detectedBank = 'البنك الأهلي المصري';
  } else if (
    lower.includes('بنك مصر') ||
    lower.includes('bm') ||
    senderLower.includes('banque misr') ||
    senderLower.includes('bm')
  ) {
    walletType = 'bank';
    detectedBank = 'بنك مصر';
  } else if (
    lower.includes('cib') ||
    senderLower.includes('cib')
  ) {
    walletType = 'bank';
    detectedBank = 'البنك التجاري الدولي (CIB)';
  } else if (
    lower.includes('qnb') ||
    senderLower.includes('qnb')
  ) {
    walletType = 'bank';
    detectedBank = 'QNB';
  } else if (
    lower.includes('telda') ||
    lower.includes('تيلدا')
  ) {
    walletType = 'instapay'; // Smart card
    sourceApp = 'Telda';
  }

  // 2. Detect Transaction Type (Expense vs Income)
  const isIncomeIndicators = [
    'تم استلام',
    'استلمت',
    'تم ايداع',
    'تم إيداع',
    'تم اضافة',
    'تم إضافة',
    'تحويل وارد',
    'مرتب',
    'credited',
    'received',
    'deposited',
  ];

  const isExpenseIndicators = [
    'تم تحويل',
    'تم خصم',
    'خصم مبلغ',
    'تم سحب',
    'سحب نقدي',
    'سداد',
    'دفع فاتورة',
    'شراء',
    'مشتريات',
    'debited',
    'paid',
    'purchase',
    'withdrawn',
  ];

  const hasIncome = isIncomeIndicators.some((word) => lower.includes(word));
  const hasExpense = isExpenseIndicators.some((word) => lower.includes(word));

  if (hasIncome && !hasExpense) {
    type = 'income';
    category = 'تحويل وارد';
  } else {
    type = 'expense';
    category = 'تسوق ومشتريات';
  }

  // 3. Extract Amount
  // Matches patterns like:
  // "مبلغ 500.00 جم" or "500 جنيه" or "EGP 500.00" or "500.00 EGP" or "1,250.50"
  const amountRegexes = [
    /(?:مبلغ|قيمة|بمبلغ|بـ|ب)\s*([0-9]+(?:[\.,][0-9]{1,2})?)\s*(?:جم|جنيه|egp|le)/i,
    /([0-9]+(?:[\.,][0-9]{1,2})?)\s*(?:جم|جنيه|egp|le)/i,
    /(?:egp|le)\s*([0-9]+(?:[\.,][0-9]{1,2})?)/i,
    /(?:debited|credited|withdrawn|paid|by)\s*(?:egp|le)?\s*([0-9]+(?:[\.,][0-9]{1,2})?)/i,
  ];

  for (const regex of amountRegexes) {
    const match = text.match(regex);
    if (match && match[1]) {
      const cleanNum = match[1].replace(/,/g, '');
      const parsed = parseFloat(cleanNum);
      if (!isNaN(parsed) && parsed > 0) {
        amount = parsed;
        isFinancial = true;
        break;
      }
    }
  }

  // Fallback: If no currency keyword was directly attached, find first reasonable number
  if (!isFinancial) {
    const fallbackMatch = text.match(/([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{1,2})?|[0-9]+(?:\.[0-9]{1,2})?)/);
    if (fallbackMatch && fallbackMatch[1]) {
      const cleanNum = fallbackMatch[1].replace(/,/g, '');
      const parsed = parseFloat(cleanNum);
      if (!isNaN(parsed) && parsed > 0 && parsed < 10000000) {
        amount = parsed;
        isFinancial = hasIncome || hasExpense;
      }
    }
  }

  // 4. Extract Remaining Balance if present
  const balanceRegexes = [
    /(?:الرصيد المتاح|الرصيد الحالي|رصيدك الحالي هو|رصيدك المتبقي هو|available balance|balance is)\s*(?:هو|:)?\s*(?:egp|le)?\s*([0-9]+(?:[\.,][0-9]{1,2})?)/i,
  ];
  for (const bRegex of balanceRegexes) {
    const bMatch = text.match(bRegex);
    if (bMatch && bMatch[1]) {
      const bNum = parseFloat(bMatch[1].replace(/,/g, ''));
      if (!isNaN(bNum)) {
        extractedBalance = bNum;
        break;
      }
    }
  }

  // 5. Intelligent Category & Note Extraction
  if (lower.includes('كارفور') || lower.includes('carrefour') || lower.includes('ماركت') || lower.includes('سوبر')) {
    category = 'طعام ومشروبات';
    note = 'سوبرماركت / مشتريات غذائية';
  } else if (lower.includes('بنزين') || lower.includes('طاقة') || lower.includes('chillout') || lower.includes('gas') || lower.includes('uber') || lower.includes('اوبر')) {
    category = 'مواصلات وبنزين';
    note = 'مواصلات أو بنزين';
  } else if (lower.includes('كهرباء') || lower.includes('مياه') || lower.includes('غاز') || lower.includes('فاتورة') || lower.includes('we') || lower.includes('vodafone')) {
    category = 'فواتير ومرافق';
    note = 'سداد فواتير أو شحن';
  } else if (lower.includes('صيدلية') || lower.includes('pharmacy') || lower.includes('مستشفى') || lower.includes('دكتور')) {
    category = 'صحة وأدوية';
    note = 'صيدلية أو رعاية صحية';
  } else if (lower.includes('مطعم') || lower.includes('restaurant') || lower.includes('mcdonald') || lower.includes('kfc')) {
    category = 'طعام ومشروبات';
    note = 'مطاعم وخروجات';
  } else if (lower.includes('مرتب') || lower.includes('salary') || lower.includes('رواتب')) {
    category = 'مرتب شهري';
    type = 'income';
    note = 'مرتب العمل';
  } else if (type === 'income') {
    note = `تحويل وارد إلى ${detectedBank || (walletType === 'instapay' ? 'إنستاباي' : 'المحفظة')}`;
  } else {
    note = `عملية ${type === 'expense' ? 'سحب/شراء' : 'إيداع'} عبر ${detectedBank || (walletType === 'instapay' ? 'إنستاباي' : 'المحفظة')}`;
  }

  return {
    isFinancial,
    type,
    amount,
    walletType,
    detectedBank,
    category,
    extractedBalance,
    note,
    rawText,
  };
};
