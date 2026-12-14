import {
  Wallet,
  Certificate,
  AppSettings,
  Transaction,
  SavingsGoal,
  RecurringBill,
  DebtRecord,
  AssetRecord,
} from '../types';

export const EXPENSE_CATEGORIES = [
  { id: 'food', name: 'طعام ومشروبات', icon: 'Utensils', color: '#f97316' },
  { id: 'transport', name: 'مواصلات وبنزين', icon: 'Car', color: '#3b82f6' },
  { id: 'bills', name: 'فواتير ومرافق', icon: 'Receipt', color: '#eab308' },
  { id: 'shopping', name: 'تسوق ومشتريات', icon: 'ShoppingBag', color: '#ec4899' },
  { id: 'housing', name: 'سكن وإيجار', icon: 'Home', color: '#8b5cf6' },
  { id: 'health', name: 'صحة وأدوية', icon: 'HeartPulse', color: '#ef4444' },
  { id: 'entertainment', name: 'ترفيه وخروجات', icon: 'Gamepad2', color: '#06b6d4' },
  { id: 'education', name: 'تعليم وتطوير', icon: 'GraduationCap', color: '#10b981' },
  { id: 'installments', name: 'أقساط والتزامات', icon: 'CreditCard', color: '#64748b' },
  { id: 'charity', name: 'صدقة ومساعدات', icon: 'Gift', color: '#14b8a6' },
  { id: 'other_expense', name: 'مصاريف أخرى', icon: 'MoreHorizontal', color: '#94a3b8' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', name: 'مرتب شهري', icon: 'Briefcase', color: '#10b981' },
  { id: 'cert_yield', name: 'عائد شهادة بنكية', icon: 'TrendingUp', color: '#eab308' },
  { id: 'freelance', name: 'عمل حر / إضافي', icon: 'Laptop', color: '#3b82f6' },
  { id: 'bonus', name: 'مكافأة وحوافز', icon: 'Award', color: '#f59e0b' },
  { id: 'investment', name: 'أرباح استثمار', icon: 'LineChart', color: '#8b5cf6' },
  { id: 'transfer_in', name: 'تحويل وارد', icon: 'ArrowDownLeft', color: '#06b6d4' },
  { id: 'other_income', name: 'دخل آخر', icon: 'PlusCircle', color: '#64748b' },
];

export const WALLET_PRESETS: Wallet[] = [
  {
    id: 'wallet_cash',
    name: 'كاش في الجيب',
    type: 'cash' as const,
    balance: 0,
    color: '#10b981', // emerald
    iconName: 'Banknote',
  },
  {
    id: 'wallet_instapay',
    name: 'إنستاباي (InstaPay)',
    type: 'instapay' as const,
    balance: 0,
    color: '#8b5cf6', // purple / violet
    iconName: 'Zap',
  },
  {
    id: 'wallet_nbe',
    name: 'البنك الأهلي المصري',
    type: 'bank' as const,
    balance: 0,
    bankName: 'البنك الأهلي المصري',
    accountNumber: '',
    color: '#059669', // green
    iconName: 'Building2',
  },
  {
    id: 'wallet_vodafone',
    name: 'فودافون كاش',
    type: 'vodafone_cash' as const,
    balance: 0,
    color: '#ef4444', // red
    iconName: 'Smartphone',
  },
];

export const INITIAL_CERTIFICATES: Certificate[] = [];

export const INITIAL_SETTINGS: AppSettings = {
  currency: 'ج.م',
  userName: 'يا بطل',
  salarySettings: {
    hasSalary: false,
    amount: 0,
    payDay: 25,
    destinationWalletId: 'wallet_nbe',
    jobTitle: '',
    companyName: '',
    autoDeposit: false,
  },
  budgets: [
    { category: 'طعام ومشروبات', monthlyLimit: 5000 },
    { category: 'مواصلات وبنزين', monthlyLimit: 2000 },
    { category: 'تسوق ومشتريات', monthlyLimit: 3000 },
    { category: 'فواتير ومرافق', monthlyLimit: 1500 },
  ],
  security: {
    isPinEnabled: false,
    pinCode: '',
    useBiometrics: false,
    isPrivacyModeActive: false,
  },
};

export const INITIAL_GOALS: SavingsGoal[] = [];

export const INITIAL_RECURRING_BILLS: RecurringBill[] = [];

export const INITIAL_TRANSACTIONS: Transaction[] = [];

export const INITIAL_DEBTS: DebtRecord[] = [];

export const INITIAL_ASSETS: AssetRecord[] = [];
