import React, { createContext, useContext, useState, useEffect, useMemo, useRef, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import {
  Wallet,
  Certificate,
  Transaction,
  AppSettings,
  SavingsGoal,
  RecurringBill,
  DebtRecord,
  AssetRecord,
  TransactionType,
  ThemeMode,
} from '../types';
import {
  WALLET_PRESETS,
  INITIAL_CERTIFICATES,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_GOALS,
  INITIAL_RECURRING_BILLS,
  INITIAL_DEBTS,
  INITIAL_ASSETS,
} from '../utils/constants';
import {
  calculateCertificateYield,
  getCurrentMonthKey,
  formatCurrency,
} from '../utils/finance';
import { parseFinancialMessage } from '../utils/smsParser';
import { exportTransactionsCSV, printMonthlyStatement } from '../utils/statementExport';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface AppContextType {
  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Data
  wallets: Wallet[];
  certificates: Certificate[];
  transactions: Transaction[];
  settings: AppSettings;
  savingsGoals: SavingsGoal[];
  recurringBills: RecurringBill[];
  debts: DebtRecord[];
  assets: AssetRecord[];
  notifications: ToastMessage[];

  // Security & Privacy
  isAppLocked: boolean;
  unlockApp: (pin: string) => boolean;
  setPinCode: (pin: string) => void;
  disablePin: () => void;
  isPrivacyMode: boolean;
  togglePrivacyMode: () => void;

  // Theme
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;

  // Modals & UI States
  isAddTxModalOpen: boolean;
  setIsAddTxModalOpen: (open: boolean) => void;
  isTransferModalOpen: boolean;
  setIsTransferModalOpen: (open: boolean) => void;
  isAddCertModalOpen: boolean;
  setIsAddCertModalOpen: (open: boolean) => void;
  isAddWalletModalOpen: boolean;
  setIsAddWalletModalOpen: (open: boolean) => void;
  isEditTxModalOpen: boolean;
  setIsEditTxModalOpen: (open: boolean) => void;
  editingTransaction: Transaction | null;
  openEditTxModal: (tx: Transaction) => void;
  closeEditTxModal: () => void;

  // Actions
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addWallet: (wallet: Omit<Wallet, 'id'>) => void;
  updateWallet: (id: string, wallet: Partial<Wallet>) => void;
  deleteWallet: (id: string) => void;
  transferBetweenWallets: (fromWalletId: string, toWalletId: string, amount: number, note?: string) => boolean;

  addCertificate: (cert: Omit<Certificate, 'id'>) => void;
  updateCertificate: (id: string, cert: Partial<Certificate>) => void;
  deleteCertificate: (id: string) => void;
  manuallyCollectCertificateYield: (certId: string) => void;

  updateSalarySettings: (salary: AppSettings['salarySettings']) => void;
  claimSalaryManually: () => void;
  updateSettings: (newSettings: Partial<AppSettings>) => void;

  // Goals
  addGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateGoal: (id: string, goal: Partial<SavingsGoal>) => void;
  deleteGoal: (id: string) => void;
  contributeToGoal: (goalId: string, amount: number, fromWalletId: string) => boolean;
  withdrawFromGoal: (goalId: string, amount: number, toWalletId: string) => boolean;

  // Recurring Bills & Commitments
  addRecurringBill: (bill: Omit<RecurringBill, 'id'>) => void;
  updateRecurringBill: (id: string, updates: Partial<RecurringBill>) => void;
  deleteRecurringBill: (id: string) => void;
  payBillManually: (billId: string) => void;

  // Debts & Gam'eya
  addDebt: (debt: Omit<DebtRecord, 'id' | 'createdAt'>) => void;
  updateDebt: (id: string, updates: Partial<DebtRecord>) => void;
  deleteDebt: (id: string) => void;
  recordDebtPayment: (debtId: string, amount: number, walletId?: string) => void;

  // Assets (Gold & Currencies)
  addAsset: (asset: Omit<AssetRecord, 'id' | 'lastUpdated'>) => void;
  updateAsset: (id: string, updates: Partial<AssetRecord>) => void;
  deleteAsset: (id: string) => void;
  updateAllAssetPrices: (rates: {
    gold24: number;
    gold21: number;
    gold18: number;
    usd: number;
    eur: number;
    sar: number;
    aed: number;
    kwd: number;
  }) => void;

  // Statement Export
  exportStatementCSV: (monthKey?: string) => void;
  printStatement: (monthKey?: string) => void;

  // Data Management
  resetToDemoData: () => void;
  clearAllData: () => void;
  fixDuplicateCertificateYields: () => void;
  exportBackupJSON: () => void;
  importBackupJSON: (jsonData: string) => boolean;
  dismissNotification: (id: string) => void;
  handleIncomingFinancialMessage: (rawText: string, sender?: string) => void;
  simulateIncomingMessage: (text: string) => void;
  isAutoSyncActive: boolean;

  // Totals & Computations
  totalLiquidBalance: number;
  totalCertificatesPrincipal: number;
  totalGoldValue: number;
  totalCurrenciesValue: number;
  totalAssetsValue: number;
  totalDebtsOwedToMe: number;
  totalDebtsIOwe: number;
  totalNetWorth: number;
  monthlyExpectedCertYield: number;
  currentMonthExpenses: number;
  currentMonthIncome: number;
  totalMonthlyBills: number;
  totalPaidBillsThisMonth: number;
  totalPendingBillsThisMonth: number;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  WALLETS: 'flousi_wallets_v5',
  CERTS: 'flousi_certs_v5',
  TXS: 'flousi_txs_v5',
  SETTINGS: 'flousi_settings_v5',
  GOALS: 'flousi_goals_v5',
  BILLS: 'flousi_bills_v5',
  DEBTS: 'flousi_debts_v5',
  ASSETS: 'flousi_assets_v5',
  PRIVACY: 'flousi_privacy_v5',
  THEME: 'flousi_theme_v5',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Theme State
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {}
    return 'light'; // وضع فاتح افتراضي مريح للعين
  });

  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDarkMode = themeMode === 'system' ? systemPrefersDark : themeMode === 'dark';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, themeMode);
    } catch {}

    const root = document.documentElement;
    const body = document.body;
    if (isDarkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
      root.setAttribute('data-theme', 'dark');
      if (body) {
        body.classList.add('dark');
        body.classList.remove('light');
      }
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
      if (body) {
        body.classList.remove('dark');
        body.classList.add('light');
      }
    }

    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', isDarkMode ? '#0d1117' : '#f8fafc');
    }
  }, [themeMode, isDarkMode]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Modals state
  const [isAddTxModalOpen, setIsAddTxModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isAddCertModalOpen, setIsAddCertModalOpen] = useState(false);
  const [isAddWalletModalOpen, setIsAddWalletModalOpen] = useState(false);
  const [isEditTxModalOpen, setIsEditTxModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const openEditTxModal = (tx: Transaction) => {
    setEditingTransaction(tx);
    setIsEditTxModalOpen(true);
  };

  const closeEditTxModal = () => {
    setEditingTransaction(null);
    setIsEditTxModalOpen(false);
  };

  const [notifications, setNotifications] = useState<ToastMessage[]>([]);

  // Persistent States
  const [wallets, setWallets] = useState<Wallet[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.WALLETS);
    return saved ? JSON.parse(saved) : WALLET_PRESETS;
  });

  const [certificates, setCertificates] = useState<Certificate[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CERTS);
    return saved ? JSON.parse(saved) : INITIAL_CERTIFICATES;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TXS);
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.GOALS);
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [recurringBills, setRecurringBills] = useState<RecurringBill[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BILLS);
    return saved ? JSON.parse(saved) : INITIAL_RECURRING_BILLS;
  });

  const [debts, setDebts] = useState<DebtRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.DEBTS);
    return saved ? JSON.parse(saved) : INITIAL_DEBTS;
  });

  const [assets, setAssets] = useState<AssetRecord[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ASSETS);
    return saved ? JSON.parse(saved) : INITIAL_ASSETS;
  });

  // Privacy & App Lock
  const [isPrivacyMode, setIsPrivacyMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.PRIVACY) === 'true';
    } catch {
      return false;
    }
  });

  const [isAppLocked, setIsAppLocked] = useState<boolean>(() => {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        return !!(parsed.security?.isPinEnabled && parsed.security?.pinCode);
      }
    } catch {}
    return false;
  });

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.WALLETS, JSON.stringify(wallets));
  }, [wallets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CERTS, JSON.stringify(certificates));
  }, [certificates]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TXS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(savingsGoals));
  }, [savingsGoals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(recurringBills));
  }, [recurringBills]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DEBTS, JSON.stringify(debts));
  }, [debts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRIVACY, String(isPrivacyMode));
  }, [isPrivacyMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(recurringBills));
  }, [recurringBills]);

  const addNotification = (notif: Omit<ToastMessage, 'id'>) => {
    const id = Date.now().toString() + Math.random().toString();
    setNotifications((prev) => [...prev, { ...notif, id }]);
    setTimeout(() => {
      dismissNotification(id);
    }, 6000);
  };

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Automated checks for Certificate Interest & Salary
  const hasCheckedAutoDeposits = useRef(false);

  useEffect(() => {
    if (hasCheckedAutoDeposits.current) return;
    hasCheckedAutoDeposits.current = true;

    const currentMonth = getCurrentMonthKey();
    const today = new Date();
    const currentDay = today.getDate();

    let certsUpdated = false;
    let newTransactions: Transaction[] = [];
    let updatedWallets = [...wallets];
    let updatedCerts = [...certificates];

    // 1. Check Certificates Auto-Deposit (First of the month or on designated payoutDay)
    updatedCerts = updatedCerts.map((cert) => {
      if (!cert.autoDeposit) return cert;

      const payoutDay = cert.payoutDay ?? 1;

      // Check if already paid this month by checking lastPayoutDate OR checking existing transactions
      const alreadyPaidThisMonth =
        cert.lastPayoutDate === currentMonth ||
        transactions.some(
          (tx) => tx.relatedCertificateId === cert.id && tx.date.startsWith(currentMonth)
        );

      if (alreadyPaidThisMonth) {
        if (cert.lastPayoutDate !== currentMonth) {
          certsUpdated = true;
          return { ...cert, lastPayoutDate: currentMonth };
        }
        return cert;
      }

      // Check if certificate was created/started in the current month (like today)
      // Egyptian bank certificates do not pay on the day of issuance; the first payout is on 1st of the next month!
      const certStartMonth = cert.startDate ? cert.startDate.slice(0, 7) : currentMonth;
      if (certStartMonth === currentMonth) {
        certsUpdated = true;
        return { ...cert, lastPayoutDate: currentMonth };
      }

      // Only deposit if the calendar day has reached or passed the payoutDay
      if (currentDay >= payoutDay) {
        // Find destination wallet
        const destWallet = updatedWallets.find((w) => w.id === cert.destinationWalletId) || updatedWallets[0];
        if (destWallet) {
          const yieldInfo = calculateCertificateYield(cert);
          const yieldAmount = yieldInfo.monthlyEquivalent;

          if (yieldAmount > 0) {
            certsUpdated = true;
            // Credit wallet
            updatedWallets = updatedWallets.map((w) =>
              w.id === destWallet.id ? { ...w, balance: w.balance + yieldAmount } : w
            );

            // Record transaction
            const newTx: Transaction = {
              id: 'tx_cert_auto_' + Date.now() + '_' + Math.random().toString().slice(2, 6),
              type: 'income',
              amount: Math.round(yieldAmount * 100) / 100,
              walletId: destWallet.id,
              category: 'عائد شهادة بنكية',
              date: new Date().toISOString(),
              note: `عائد شهري تلقائي لشهادة ${cert.name} (${currentMonth})`,
              isAutoGenerated: true,
              relatedCertificateId: cert.id,
            };
            newTransactions.push(newTx);

            addNotification({
              type: 'success',
              title: '💰 إيداع عائد شهادة بنكية تلقائياً',
              message: `تم إضافة ${new Intl.NumberFormat('ar-EG').format(yieldAmount)} ${settings.currency} إلى "${destWallet.name}" من ${cert.name}!`,
            });
          }
        }
        return { ...cert, lastPayoutDate: currentMonth };
      }
      return cert;
    });

    // 2. Check Salary Auto-Deposit
    let salarySettingsUpdated = false;
    let newSalarySettings = { ...settings.salarySettings };

    if (
      newSalarySettings.hasSalary &&
      newSalarySettings.autoDeposit &&
      currentDay >= newSalarySettings.payDay &&
      newSalarySettings.lastCreditedMonth !== currentMonth
    ) {
      const destWallet = updatedWallets.find((w) => w.id === newSalarySettings.destinationWalletId) || updatedWallets[0];
      if (destWallet && newSalarySettings.amount > 0) {
        salarySettingsUpdated = true;
        // Credit wallet
        updatedWallets = updatedWallets.map((w) =>
          w.id === destWallet.id ? { ...w, balance: w.balance + newSalarySettings.amount } : w
        );

        // Record transaction
        const newTx: Transaction = {
          id: 'tx_salary_auto_' + Date.now(),
          type: 'income',
          amount: newSalarySettings.amount,
          walletId: destWallet.id,
          category: 'مرتب شهري',
          date: new Date().toISOString(),
          note: `مرتب شهر ${currentMonth} - ${newSalarySettings.companyName || 'العمل'}`,
          isAutoGenerated: true,
        };
        newTransactions.push(newTx);

        newSalarySettings.lastCreditedMonth = currentMonth;

        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });

        addNotification({
          type: 'success',
          title: '🎉 مبروك! نزل المرتب الشهري',
          message: `تم إيداع مرتبك بقيمة ${new Intl.NumberFormat('ar-EG').format(newSalarySettings.amount)} ${settings.currency} في "${destWallet.name}"!`,
        });
      }
    }

    // 3. Check Recurring Bills Auto-Deduction
    let billsUpdated = false;
    let updatedBills = [...recurringBills];

    updatedBills = updatedBills.map((bill) => {
      if (bill.autoDeduct && bill.lastPaidMonth !== currentMonth && currentDay >= bill.dueDay) {
        const destWallet = updatedWallets.find((w) => w.id === bill.walletId) || updatedWallets[0];
        if (destWallet && bill.amount > 0) {
          billsUpdated = true;
          // Deduct from wallet
          updatedWallets = updatedWallets.map((w) =>
            w.id === destWallet.id ? { ...w, balance: w.balance - bill.amount } : w
          );

          // Record expense transaction
          const newTx: Transaction = {
            id: 'tx_bill_auto_' + Date.now() + '_' + Math.random().toString().slice(2, 6),
            type: 'expense',
            amount: bill.amount,
            walletId: destWallet.id,
            category: bill.category,
            date: new Date().toISOString(),
            note: `خصم شهري تلقائي لـ ${bill.name} (${currentMonth})`,
            isAutoGenerated: true,
          };
          newTransactions.push(newTx);

          addNotification({
            type: 'info',
            title: '💳 خصم التزام شهري تلقائياً',
            message: `تم خصم ${bill.name} بقيمة ${bill.amount} ${settings.currency} من "${destWallet.name}".`,
          });
        }
        return { ...bill, lastPaidMonth: currentMonth };
      }
      return bill;
    });

    if (billsUpdated) {
      setRecurringBills(updatedBills);
    }

    if (certsUpdated) {
      setCertificates(updatedCerts);
      setWallets(updatedWallets);
    }
    if (salarySettingsUpdated) {
      setSettings((prev) => ({ ...prev, salarySettings: newSalarySettings }));
      setWallets(updatedWallets);
    }
    if (newTransactions.length > 0) {
      setTransactions((prev) => [...newTransactions, ...prev]);
    }
  }, []); // Run on mount

  // Transaction Actions
  const addTransaction = (txData: Omit<Transaction, 'id'>) => {
    const id = 'tx_' + Date.now() + '_' + Math.random().toString().slice(2, 6);
    const newTx: Transaction = { ...txData, id };

    // Update wallet balance
    setWallets((prevWallets) =>
      prevWallets.map((wallet) => {
        if (wallet.id === txData.walletId) {
          if (txData.type === 'expense') {
            return { ...wallet, balance: wallet.balance - txData.amount };
          } else if (txData.type === 'income') {
            return { ...wallet, balance: wallet.balance + txData.amount };
          } else if (txData.type === 'transfer' && txData.toWalletId) {
            return { ...wallet, balance: wallet.balance - txData.amount };
          }
        }
        if (txData.type === 'transfer' && wallet.id === txData.toWalletId) {
          return { ...wallet, balance: wallet.balance + txData.amount };
        }
        return wallet;
      })
    );

    setTransactions((prev) => [newTx, ...prev]);

    addNotification({
      type: 'success',
      title: 'تمت العملية بنجاح',
      message:
        txData.type === 'expense'
          ? `تم خصم ${txData.amount} ${settings.currency} من محفظتك`
          : txData.type === 'income'
          ? `تم إضافة ${txData.amount} ${settings.currency} إلى محفظتك`
          : `تم تحويل ${txData.amount} ${settings.currency} بنجاح`,
    });
  };

  const deleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;

    // Rollback wallet balance
    setWallets((prevWallets) =>
      prevWallets.map((wallet) => {
        if (wallet.id === tx.walletId) {
          if (tx.type === 'expense') {
            return { ...wallet, balance: wallet.balance + tx.amount };
          } else if (tx.type === 'income') {
            return { ...wallet, balance: wallet.balance - tx.amount };
          } else if (tx.type === 'transfer' && tx.toWalletId) {
            return { ...wallet, balance: wallet.balance + tx.amount };
          }
        }
        if (tx.type === 'transfer' && wallet.id === tx.toWalletId) {
          return { ...wallet, balance: wallet.balance - tx.amount };
        }
        return wallet;
      })
    );

    setTransactions((prev) => prev.filter((t) => t.id !== id));
    addNotification({
      type: 'info',
      title: 'تم حذف العملية',
      message: 'تم التراجع عن أثر العملية في رصيد المحفظة.',
    });
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    const oldTx = transactions.find((t) => t.id === id);
    if (!oldTx) return;

    const newTx: Transaction = { ...oldTx, ...updates };

    // Reconcile wallets
    setWallets((prevWallets) => {
      // Step 1: Revert oldTx effect
      let temp = prevWallets.map((w) => {
        if (w.id === oldTx.walletId) {
          if (oldTx.type === 'expense') return { ...w, balance: w.balance + oldTx.amount };
          if (oldTx.type === 'income') return { ...w, balance: w.balance - oldTx.amount };
          if (oldTx.type === 'transfer' && oldTx.toWalletId) return { ...w, balance: w.balance + oldTx.amount };
        }
        if (oldTx.type === 'transfer' && w.id === oldTx.toWalletId) {
          return { ...w, balance: w.balance - oldTx.amount };
        }
        return w;
      });

      // Step 2: Apply newTx effect
      temp = temp.map((w) => {
        if (w.id === newTx.walletId) {
          if (newTx.type === 'expense') return { ...w, balance: w.balance - newTx.amount };
          if (newTx.type === 'income') return { ...w, balance: w.balance + newTx.amount };
          if (newTx.type === 'transfer' && newTx.toWalletId) return { ...w, balance: w.balance - newTx.amount };
        }
        if (newTx.type === 'transfer' && w.id === newTx.toWalletId) {
          return { ...w, balance: w.balance + newTx.amount };
        }
        return w;
      });

      return temp;
    });

    setTransactions((prev) => prev.map((t) => (t.id === id ? newTx : t)));
    addNotification({
      type: 'success',
      title: 'تم تعديل العملية بنجاح',
      message: 'تم تحديث تفاصيل المعاملة وضبط رصيد المحفظة.',
    });
  };

  // Wallet Actions
  const addWallet = (walletData: Omit<Wallet, 'id'>) => {
    const id = 'wallet_' + Date.now();
    const newWallet: Wallet = { ...walletData, id };
    setWallets((prev) => [...prev, newWallet]);
    addNotification({
      type: 'success',
      title: 'تم إنشاء المحفظة',
      message: `تم إضافة "${walletData.name}" برصيد ${walletData.balance} ${settings.currency}`,
    });
  };

  const updateWallet = (id: string, updates: Partial<Wallet>) => {
    setWallets((prev) => prev.map((w) => (w.id === id ? { ...w, ...updates } : w)));
    addNotification({
      type: 'info',
      title: 'تم تحديث المحفظة',
      message: 'تم حفظ التعديلات بنجاح',
    });
  };

  const deleteWallet = (id: string) => {
    if (wallets.length <= 1) {
      addNotification({
        type: 'error',
        title: 'تعذر الحذف',
        message: 'يجب أن تظل محفظة واحدة على الأقل في حسابك.',
      });
      return;
    }
    setWallets((prev) => prev.filter((w) => w.id !== id));
    addNotification({
      type: 'info',
      title: 'تم حذف المحفظة',
      message: 'تم إزالة المحفظة من القائمة.',
    });
  };

  const transferBetweenWallets = (
    fromWalletId: string,
    toWalletId: string,
    amount: number,
    note?: string
  ): boolean => {
    const fromWallet = wallets.find((w) => w.id === fromWalletId);
    const toWallet = wallets.find((w) => w.id === toWalletId);

    if (!fromWallet || !toWallet) {
      addNotification({
        type: 'error',
        title: 'خطأ في التحويل',
        message: 'إحدى المحافظ غير موجودة.',
      });
      return false;
    }

    if (fromWallet.balance < amount) {
      addNotification({
        type: 'warning',
        title: 'رصيد غير كافٍ',
        message: `رصيد "${fromWallet.name}" الحالي (${fromWallet.balance} ${settings.currency}) أقل من المبلغ المطلوب تحويله!`,
      });
      return false;
    }

    addTransaction({
      type: 'transfer',
      amount,
      walletId: fromWalletId,
      toWalletId,
      category: 'تحويل داخلي',
      date: new Date().toISOString(),
      note: note || `تحويل من ${fromWallet.name} إلى ${toWallet.name}`,
    });

    return true;
  };

  // Certificate Actions
  const addCertificate = (certData: Omit<Certificate, 'id'>) => {
    const id = 'cert_' + Date.now();
    const currentMonth = getCurrentMonthKey();
    const newCert: Certificate = {
      ...certData,
      id,
      payoutDay: certData.payoutDay ?? 1,
      lastPayoutDate: certData.lastPayoutDate || currentMonth,
    };
    setCertificates((prev) => [...prev, newCert]);
    addNotification({
      type: 'success',
      title: 'تمت إضافة الشهادة بنجاح 🏦',
      message: `تم تسجيل الشهادة بقيمة ${new Intl.NumberFormat('ar-EG').format(certData.principalAmount)} ${settings.currency}. سيبدأ الإيداع التلقائي أول الشهر القادم.`,
    });
  };

  const updateCertificate = (id: string, updates: Partial<Certificate>) => {
    setCertificates((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    addNotification({
      type: 'info',
      title: 'تم التحديث',
      message: 'تم تحديث بيانات الشهادة بنجاح',
    });
  };

  const deleteCertificate = (id: string) => {
    setCertificates((prev) => prev.filter((c) => c.id !== id));
    addNotification({
      type: 'info',
      title: 'تم حذف الشهادة',
      message: 'تم إزالة الشهادة بنجاح.',
    });
  };

  const manuallyCollectCertificateYield = (certId: string) => {
    const cert = certificates.find((c) => c.id === certId);
    if (!cert) return;

    const destWallet = wallets.find((w) => w.id === cert.destinationWalletId) || wallets[0];
    const yieldInfo = calculateCertificateYield(cert);
    const yieldAmount = yieldInfo.monthlyEquivalent;

    addTransaction({
      type: 'income',
      amount: Math.round(yieldAmount * 100) / 100,
      walletId: destWallet.id,
      category: 'عائد شهادة بنكية',
      date: new Date().toISOString(),
      note: `صرف عائد يدوي لشهادة ${cert.name}`,
      isAutoGenerated: false,
      relatedCertificateId: cert.id,
    });

    setCertificates((prev) =>
      prev.map((c) => (c.id === certId ? { ...c, lastPayoutDate: getCurrentMonthKey() } : c))
    );

    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
    });

    addNotification({
      type: 'success',
      title: 'تم استلام الفائدة! 💰',
      message: `تم إضافة ${yieldAmount} ${settings.currency} إلى "${destWallet.name}" بنجاح!`,
    });
  };

  // Salary Actions
  const updateSalarySettings = (salary: AppSettings['salarySettings']) => {
    setSettings((prev) => ({ ...prev, salarySettings: salary }));
    addNotification({
      type: 'success',
      title: 'تم حفظ إعدادات المرتب',
      message: `تم ضبط المرتب الشهري: ${salary.amount} ${settings.currency} يوم ${salary.payDay} من كل شهر.`,
    });
  };

  const claimSalaryManually = () => {
    const { salarySettings } = settings;
    if (!salarySettings.hasSalary || salarySettings.amount <= 0) {
      addNotification({
        type: 'warning',
        title: 'لم يتم تحديد المرتب',
        message: 'يرجى إدخال بيانات المرتب أولاً في قسم إعدادات المرتب.',
      });
      return;
    }

    const destWallet = wallets.find((w) => w.id === salarySettings.destinationWalletId) || wallets[0];
    const currentMonth = getCurrentMonthKey();

    addTransaction({
      type: 'income',
      amount: salarySettings.amount,
      walletId: destWallet.id,
      category: 'مرتب شهري',
      date: new Date().toISOString(),
      note: `استلام مرتب شهر (${currentMonth}) - ${salarySettings.companyName || 'العمل'}`,
    });

    setSettings((prev) => ({
      ...prev,
      salarySettings: {
        ...prev.salarySettings,
        lastCreditedMonth: currentMonth,
      },
    }));

    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
    });

    addNotification({
      type: 'success',
      title: 'مبروك استلام المرتب! 💵',
      message: `تم إضافة ${salarySettings.amount} ${settings.currency} إلى "${destWallet.name}".`,
    });
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    addNotification({
      type: 'info',
      title: 'تم حفظ الإعدادات',
      message: 'تم تطبيق التغييرات بنجاح',
    });
  };

  // Goals Actions
  const addGoal = (goalData: Omit<SavingsGoal, 'id'>) => {
    const id = 'goal_' + Date.now();
    setSavingsGoals((prev) => [...prev, { ...goalData, id }]);
    addNotification({
      type: 'success',
      title: 'تم إنشاء الهدف',
      message: `تم إضافة هدف التوفير: "${goalData.title}" بنجاح`,
    });
  };

  const updateGoal = (id: string, updates: Partial<SavingsGoal>) => {
    setSavingsGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  };

  const deleteGoal = (id: string) => {
    setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const contributeToGoal = (goalId: string, amount: number, fromWalletId: string): boolean => {
    const wallet = wallets.find((w) => w.id === fromWalletId);
    const goal = savingsGoals.find((g) => g.id === goalId);

    if (!wallet || !goal) return false;
    if (wallet.balance < amount) {
      addNotification({
        type: 'warning',
        title: 'رصيد المحفظة غير كافٍ',
        message: 'لا يوجد رصيد كافٍ في المحفظة للإيداع في الهدف.',
      });
      return false;
    }

    // Deduct from wallet and record expense/transfer
    addTransaction({
      type: 'expense',
      amount,
      walletId: fromWalletId,
      category: 'أقساط والتزامات',
      date: new Date().toISOString(),
      note: `إيداع في هدف التوفير: ${goal.title}`,
    });

    const newSaved = goal.savedAmount + amount;
    setSavingsGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, savedAmount: newSaved } : g))
    );

    if (newSaved >= goal.targetAmount) {
      confetti({
        particleCount: 100,
        spread: 90,
        origin: { y: 0.5 },
      });
      addNotification({
        type: 'success',
        title: '🎉 ألف مبروك! حققت الهدف!',
        message: `لقد حققت الهدف بالكامل: "${goal.title}"! استمر في الإنجاز!`,
      });
    } else {
      addNotification({
        type: 'success',
        title: 'خطوة ممتازة نحو هدفك!',
        message: `تم إضافة ${amount} ${settings.currency} إلى "${goal.title}"`,
      });
    }

    return true;
  };

  const withdrawFromGoal = (goalId: string, amount: number, toWalletId: string): boolean => {
    const wallet = wallets.find((w) => w.id === toWalletId);
    const goal = savingsGoals.find((g) => g.id === goalId);
    if (!wallet || !goal || amount <= 0 || goal.savedAmount < amount) return false;

    // Credit wallet and record income
    addTransaction({
      type: 'income',
      amount,
      walletId: toWalletId,
      category: 'استرداد مدخرات',
      date: new Date().toISOString(),
      note: `سحب من حصالة: ${goal.title}`,
    });

    setSavingsGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, savedAmount: g.savedAmount - amount } : g))
    );

    addNotification({
      type: 'info',
      title: 'تم السحب من الحصالة',
      message: `تم تحويل ${formatCurrency(amount, settings.currency)} إلى "${wallet.name}".`,
    });
    return true;
  };

  // Debts Actions
  const addDebt = (debtData: Omit<DebtRecord, 'id' | 'createdAt'>) => {
    const id = 'debt_' + Date.now();
    const newDebt: DebtRecord = { ...debtData, id, createdAt: new Date().toISOString() };
    setDebts((prev) => [newDebt, ...prev]);
    addNotification({
      type: 'success',
      title: 'تم تسجيل المعاملة',
      message: `تم حفظ ${debtData.type === 'owed_to_me' ? 'مستحق لك عند' : debtData.type === 'gameya' ? 'جمعية' : 'دين عليك لـ'} ${debtData.personOrGroup}.`,
    });
  };

  const updateDebt = (id: string, updates: Partial<DebtRecord>) => {
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
  };

  const deleteDebt = (id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  };

  const recordDebtPayment = (debtId: string, amount: number, walletId?: string) => {
    const debt = debts.find((d) => d.id === debtId);
    if (!debt || amount <= 0) return;

    const newPaid = debt.paidAmount + amount;
    const isSettled = newPaid >= debt.totalAmount;

    setDebts((prev) =>
      prev.map((d) =>
        d.id === debtId
          ? { ...d, paidAmount: newPaid, status: isSettled ? 'settled' : 'active' }
          : d
      )
    );

    if (walletId) {
      if (debt.type === 'owed_to_me') {
        addTransaction({
          type: 'income',
          amount,
          walletId,
          category: 'سداد ديون مستحقة',
          date: new Date().toISOString(),
          note: `تحصيل من ${debt.personOrGroup}`,
        });
      } else {
        addTransaction({
          type: 'expense',
          amount,
          walletId,
          category: debt.type === 'gameya' ? 'أقساط والتزامات' : 'سداد ديون',
          date: new Date().toISOString(),
          note: `سداد لـ ${debt.personOrGroup}`,
        });
      }
    }

    addNotification({
      type: 'success',
      title: isSettled ? 'تمت التسوية بالكامل! ✅' : 'تم تسجيل الدفعة',
      message: `تم تسجيل سداد ${formatCurrency(amount, settings.currency)}.`,
    });
  };

  // Assets Actions
  const addAsset = (assetData: Omit<AssetRecord, 'id' | 'lastUpdated'>) => {
    const id = 'asset_' + Date.now();
    const newAsset: AssetRecord = { ...assetData, id, lastUpdated: new Date().toISOString() };
    setAssets((prev) => [newAsset, ...prev]);
    addNotification({
      type: 'success',
      title: 'تمت إضافة الأصل',
      message: `تم تسجيل ${assetData.name} في محفظة الأصول بنجاح.`,
    });
  };

  const updateAsset = (id: string, updates: Partial<AssetRecord>) => {
    setAssets((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates, lastUpdated: new Date().toISOString() } : a))
    );
  };

  const deleteAsset = (id: string) => {
    setAssets((prev) => prev.filter((a) => a.id !== id));
  };

  const updateAllAssetPrices = (rates: {
    gold24: number;
    gold21: number;
    gold18: number;
    usd: number;
    eur: number;
    sar: number;
    aed: number;
    kwd: number;
  }) => {
    const nowStr = new Date().toISOString();
    setAssets((prev) =>
      prev.map((asset) => {
        let newPrice = asset.unitPriceEGP;
        if (asset.type === 'gold') {
          const purity = (asset.purityOrCode || '').toUpperCase();
          const name = asset.name || '';
          if (purity.includes('24') || name.includes('24')) {
            newPrice = rates.gold24;
          } else if (purity.includes('18') || name.includes('18')) {
            newPrice = rates.gold18;
          } else {
            // default 21K (e.g. جنيه ذهب or 21K)
            newPrice = rates.gold21;
          }
        } else if (asset.type === 'currency') {
          const code = ((asset.purityOrCode || '') + ' ' + (asset.name || '')).toUpperCase();
          if (code.includes('USD') || code.includes('دولار')) newPrice = rates.usd;
          else if (code.includes('EUR') || code.includes('يورو')) newPrice = rates.eur;
          else if (code.includes('SAR') || code.includes('ريال')) newPrice = rates.sar;
          else if (code.includes('AED') || code.includes('درهم')) newPrice = rates.aed;
          else if (code.includes('KWD') || code.includes('دينار')) newPrice = rates.kwd;
        }
        return {
          ...asset,
          unitPriceEGP: Math.round(newPrice * 100) / 100,
          lastUpdated: nowStr,
        };
      })
    );
    addNotification({
      type: 'success',
      title: 'تم تحديث أسعار الأصول ⚡',
      message: 'تم تحديث كافة أسعار الذهب والعملات في محفظتك بنجاح.',
    });
  };

  // Security & Privacy Actions
  const togglePrivacyMode = () => {
    setIsPrivacyMode((prev) => !prev);
  };

  const unlockApp = (pin: string): boolean => {
    if (!settings.security?.isPinEnabled) {
      setIsAppLocked(false);
      return true;
    }
    if (settings.security.pinCode === pin) {
      setIsAppLocked(false);
      return true;
    }
    return false;
  };

  const setPinCode = (pin: string) => {
    updateSettings({
      security: {
        ...(settings.security || { useBiometrics: false, isPrivacyModeActive: false }),
        isPinEnabled: true,
        pinCode: pin,
      },
    });
    addNotification({
      type: 'success',
      title: 'تم تفعيل الرمز السري 🔒',
      message: 'تم قفل التطبيق برقم سري بنجاح.',
    });
  };

  const disablePin = () => {
    updateSettings({
      security: {
        ...(settings.security || { useBiometrics: false, isPrivacyModeActive: false }),
        isPinEnabled: false,
        pinCode: '',
      },
    });
    setIsAppLocked(false);
    addNotification({
      type: 'info',
      title: 'تم إيقاف الرمز السري',
      message: 'تم إلغاء قفل التطبيق.',
    });
  };

  // Statement Export
  const exportStatementCSV = (monthKey?: string) => {
    const targetKey = monthKey || getCurrentMonthKey();
    const monthTxs = transactions.filter((t) => t.date && t.date.startsWith(targetKey));
    exportTransactionsCSV(monthTxs.length > 0 ? monthTxs : transactions, wallets, settings.currency);
  };

  const printStatement = (monthKey?: string) => {
    const targetKey = monthKey || getCurrentMonthKey();
    printMonthlyStatement(targetKey, transactions, wallets, settings, totalNetWorth);
  };

  // Recurring Bills Actions
  const addRecurringBill = (billData: Omit<RecurringBill, 'id'>) => {
    const id = 'bill_' + Date.now();
    setRecurringBills((prev) => [...prev, { ...billData, id }]);
    addNotification({
      type: 'success',
      title: 'تمت إضافة الالتزام الشهري',
      message: `تم تسجيل "${billData.name}" بقيمة ${billData.amount} ${settings.currency} يوم ${billData.dueDay} من كل شهر.`,
    });
  };

  const updateRecurringBill = (id: string, updates: Partial<RecurringBill>) => {
    setRecurringBills((prev) => prev.map((b) => (b.id === id ? { ...b, ...updates } : b)));
    addNotification({
      type: 'info',
      title: 'تم التحديث',
      message: 'تم حفظ تعديلات الالتزام بنجاح.',
    });
  };

  const deleteRecurringBill = (id: string) => {
    setRecurringBills((prev) => prev.filter((b) => b.id !== id));
    addNotification({
      type: 'info',
      title: 'تم الحذف',
      message: 'تم إزالة الالتزام الشهري من القائمة.',
    });
  };

  const payBillManually = (billId: string) => {
    const bill = recurringBills.find((b) => b.id === billId);
    if (!bill) return;

    const wallet = wallets.find((w) => w.id === bill.walletId) || wallets[0];
    if (wallet.balance < bill.amount) {
      addNotification({
        type: 'warning',
        title: 'رصيد غير كافٍ',
        message: `رصيد "${wallet.name}" غير كافٍ لدفع "${bill.name}".`,
      });
      return;
    }

    const currentMonth = getCurrentMonthKey();

    addTransaction({
      type: 'expense',
      amount: bill.amount,
      walletId: wallet.id,
      category: bill.category,
      date: new Date().toISOString(),
      note: `سداد ${bill.name} (شهر ${currentMonth})`,
    });

    setRecurringBills((prev) =>
      prev.map((b) => (b.id === billId ? { ...b, lastPaidMonth: currentMonth } : b))
    );

    addNotification({
      type: 'success',
      title: 'تم السداد بنجاح! ✅',
      message: `تم خصم ${bill.amount} ${settings.currency} من "${wallet.name}" لسداد "${bill.name}".`,
    });
  };

  // Fix Duplicate / Premature Certificate Yields
  const fixDuplicateCertificateYields = () => {
    const currentMonth = getCurrentMonthKey();
    const autoCertTxs = transactions.filter(
      (tx) => tx.isAutoGenerated && tx.category === 'عائد شهادة بنكية' && tx.date.startsWith(currentMonth)
    );

    if (autoCertTxs.length === 0) {
      addNotification({
        type: 'info',
        title: 'لا توجد عوائد لتصحيحها',
        message: 'حساباتك سليمة ولا توجد عوائد مكررة حالياً.',
      });
      return;
    }

    const deductionsPerWallet: { [walletId: string]: number } = {};
    let totalDeducted = 0;
    autoCertTxs.forEach((tx) => {
      deductionsPerWallet[tx.walletId] = (deductionsPerWallet[tx.walletId] || 0) + tx.amount;
      totalDeducted += tx.amount;
    });

    setWallets((prev) =>
      prev.map((w) => {
        const toDeduct = deductionsPerWallet[w.id] || 0;
        return toDeduct > 0 ? { ...w, balance: Math.max(0, w.balance - toDeduct) } : w;
      })
    );

    const autoTxIds = new Set(autoCertTxs.map((t) => t.id));
    setTransactions((prev) => prev.filter((t) => !autoTxIds.has(t.id)));

    setCertificates((prev) => prev.map((c) => ({ ...c, lastPayoutDate: currentMonth })));

    addNotification({
      type: 'success',
      title: 'تم تصحيح الرصيد بنجاح! 🎯',
      message: `تم إلغاء ${autoCertTxs.length} عائد بقيمة ${new Intl.NumberFormat('ar-EG').format(totalDeducted)} ${settings.currency} وتصحيح رصيد المحفظة. سينزل العائد تلقائياً في 1 من الشهر القادم.`,
    });
  };

  // Reset & Backup
  const clearAllData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch (e) {
        console.error(e);
      }
    });
    setWallets(WALLET_PRESETS.map((w) => ({ ...w, balance: 0 })));
    setCertificates([]);
    setTransactions([]);
    setSettings(INITIAL_SETTINGS);
    setSavingsGoals([]);
    setRecurringBills([]);
    setDebts([]);
    setAssets([]);
    addNotification({
      type: 'success',
      title: 'تم تصفير البيانات بنجاح! 🧹',
      message: 'تم تصفير جميع المحافظ إلى 0.00 ج.م ومسح كافة العمليات والشهادات والديون. يمكنك البدء الآن بإضافة مبالغك الحقيقية.',
    });
  };

  const resetToDemoData = () => {
    setWallets(WALLET_PRESETS);
    setCertificates(INITIAL_CERTIFICATES);
    setTransactions(INITIAL_TRANSACTIONS);
    setSettings(INITIAL_SETTINGS);
    setSavingsGoals(INITIAL_GOALS);
    setRecurringBills(INITIAL_RECURRING_BILLS);
    setDebts(INITIAL_DEBTS);
    setAssets(INITIAL_ASSETS);
    addNotification({
      type: 'info',
      title: 'تم استعادة البيانات التجريبية',
      message: 'تم ملء التطبيق بنماذج جاهزة للحسابات والشهادات والمصاريف',
    });
  };

  const exportBackupJSON = () => {
    const data = {
      wallets,
      certificates,
      transactions,
      settings,
      savingsGoals,
      recurringBills,
      debts,
      assets,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flousi_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addNotification({
      type: 'success',
      title: 'تم تصدير النسخة الاحتياطية',
      message: 'تم حفظ ملف بياناتك بأمان على جهازك.',
    });
  };

  const importBackupJSON = (jsonData: string): boolean => {
    try {
      const data = JSON.parse(jsonData);
      if (data.wallets && Array.isArray(data.wallets)) setWallets(data.wallets);
      if (data.certificates && Array.isArray(data.certificates)) setCertificates(data.certificates);
      if (data.transactions && Array.isArray(data.transactions)) setTransactions(data.transactions);
      if (data.settings) setSettings(data.settings);
      if (data.savingsGoals && Array.isArray(data.savingsGoals)) setSavingsGoals(data.savingsGoals);
      if (data.recurringBills && Array.isArray(data.recurringBills)) setRecurringBills(data.recurringBills);
      if (data.debts && Array.isArray(data.debts)) setDebts(data.debts);
      if (data.assets && Array.isArray(data.assets)) setAssets(data.assets);

      addNotification({
        type: 'success',
        title: 'تمت الاستعادة بنجاح',
        message: 'تم استيراد كافة بياناتك المالية بنجاح.',
      });
      return true;
    } catch (e) {
      addNotification({
        type: 'error',
        title: 'فشل في الاستيراد',
        message: 'الملف غير صالح أو تالف.',
      });
      return false;
    }
  };

  const [isAutoSyncActive, setIsAutoSyncActive] = useState<boolean>(true);

  // Intelligent Financial Message Processor (from Webhook / SMS / Notifications)
  const handleIncomingFinancialMessage = (rawText: string, sender?: string) => {
    const parsed = parseFinancialMessage(rawText, sender);
    if (!parsed.isFinancial || parsed.amount <= 0) {
      addNotification({
        type: 'info',
        title: 'رسالة مستلمة غير مالية',
        message: 'تم استقبال الرسالة ولكن لم يتم التعرف على مبالغ مالية.',
      });
      return;
    }

    // Match best wallet
    let targetWallet = wallets.find((w) => {
      if (parsed.walletType === 'instapay' && w.type === 'instapay') return true;
      if (parsed.walletType === 'vodafone_cash' && w.type === 'vodafone_cash') return true;
      if (parsed.detectedBank && (w.name.includes(parsed.detectedBank) || (w.bankName && w.bankName.includes(parsed.detectedBank)))) return true;
      if (parsed.walletType === 'bank' && w.type === 'bank') return true;
      return false;
    });

    if (!targetWallet) {
      targetWallet = wallets[0];
    }

    addTransaction({
      type: parsed.type,
      amount: parsed.amount,
      walletId: targetWallet.id,
      category: parsed.category,
      date: new Date().toISOString(),
      note: parsed.note + ' (تلقائي من الإشعار)',
      isAutoGenerated: true,
    });

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });

    addNotification({
      type: 'success',
      title: '⚡ تم التقاط المعاملة وتحديث الرصيد أوتوماتيك!',
      message: `تم تسجيل ${parsed.type === 'expense' ? 'خصم' : 'إيداع'} ${parsed.amount} ${settings.currency} في "${targetWallet.name}".`,
    });
  };

  const simulateIncomingMessage = (text: string) => {
    handleIncomingFinancialMessage(text);
  };

  // Background Webhook Poller
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/webhook/poll');
        if (!res.ok) return;
        const data = await res.json();
        if (data.success && Array.isArray(data.messages) && data.messages.length > 0) {
          for (const msg of data.messages) {
            handleIncomingFinancialMessage(msg.text, msg.sender);
          }
        }
      } catch (err) {
        // quiet catch
      }
    }, 2500);

    return () => clearInterval(interval);
  }, [wallets, settings]);

  // Computations
  const totalLiquidBalance = useMemo(
    () => wallets.reduce((acc, w) => acc + (Number(w.balance) || 0), 0),
    [wallets]
  );

  const totalCertificatesPrincipal = useMemo(
    () => certificates.reduce((acc, c) => acc + (Number(c.principalAmount) || 0), 0),
    [certificates]
  );

  const totalGoldValue = useMemo(() => {
    return assets
      .filter((a) => a.type === 'gold')
      .reduce((sum, a) => sum + (Number(a.quantity) || 0) * (Number(a.unitPriceEGP) || 0), 0);
  }, [assets]);

  const totalCurrenciesValue = useMemo(() => {
    return assets
      .filter((a) => a.type === 'currency')
      .reduce((sum, a) => sum + (Number(a.quantity) || 0) * (Number(a.unitPriceEGP) || 0), 0);
  }, [assets]);

  const totalAssetsValue = useMemo(() => {
    return totalGoldValue + totalCurrenciesValue;
  }, [totalGoldValue, totalCurrenciesValue]);

  const totalDebtsOwedToMe = useMemo(() => {
    return debts
      .filter((d) => d.status === 'active' && d.type === 'owed_to_me')
      .reduce((sum, d) => sum + Math.max(0, (Number(d.totalAmount) || 0) - (Number(d.paidAmount) || 0)), 0);
  }, [debts]);

  const totalDebtsIOwe = useMemo(() => {
    return debts
      .filter((d) => d.status === 'active' && (d.type === 'i_owe' || d.type === 'gameya'))
      .reduce((sum, d) => sum + Math.max(0, (Number(d.totalAmount) || 0) - (Number(d.paidAmount) || 0)), 0);
  }, [debts]);

  const totalNetWorth = useMemo(
    () => totalLiquidBalance + totalCertificatesPrincipal + totalAssetsValue + totalDebtsOwedToMe - totalDebtsIOwe,
    [totalLiquidBalance, totalCertificatesPrincipal, totalAssetsValue, totalDebtsOwedToMe, totalDebtsIOwe]
  );

  const monthlyExpectedCertYield = useMemo(
    () =>
      certificates.reduce((acc, c) => {
        const y = calculateCertificateYield(c);
        return acc + y.monthlyEquivalent;
      }, 0),
    [certificates]
  );

  const currentMonthKey = getCurrentMonthKey();

  const currentMonthTransactions = useMemo(() => {
    return transactions.filter((t) => t.date && t.date.startsWith(currentMonthKey));
  }, [transactions, currentMonthKey]);

  const currentMonthExpenses = useMemo(() => {
    return currentMonthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  }, [currentMonthTransactions]);

  const currentMonthIncome = useMemo(() => {
    return currentMonthTransactions
      .filter((t) => t.type === 'income')
      .reduce((acc, t) => acc + (Number(t.amount) || 0), 0);
  }, [currentMonthTransactions]);

  const totalMonthlyBills = useMemo(
    () => recurringBills.reduce((acc, b) => acc + (Number(b.amount) || 0), 0),
    [recurringBills]
  );

  const totalPaidBillsThisMonth = useMemo(() => {
    return recurringBills
      .filter((b) => b.lastPaidMonth === currentMonthKey)
      .reduce((acc, b) => acc + (Number(b.amount) || 0), 0);
  }, [recurringBills, currentMonthKey]);

  const totalPendingBillsThisMonth = useMemo(() => {
    return recurringBills
      .filter((b) => b.lastPaidMonth !== currentMonthKey)
      .reduce((acc, b) => acc + (Number(b.amount) || 0), 0);
  }, [recurringBills, currentMonthKey]);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        wallets,
        certificates,
        transactions,
        settings,
        savingsGoals,
        recurringBills,
        debts,
        assets,
        notifications,
        isAppLocked,
        unlockApp,
        setPinCode,
        disablePin,
        isPrivacyMode,
        togglePrivacyMode,
        themeMode,
        setThemeMode,
        isDarkMode,
        toggleTheme,
        isAddTxModalOpen,
        setIsAddTxModalOpen,
        isTransferModalOpen,
        setIsTransferModalOpen,
        isAddCertModalOpen,
        setIsAddCertModalOpen,
        isAddWalletModalOpen,
        setIsAddWalletModalOpen,
        isEditTxModalOpen,
        setIsEditTxModalOpen,
        editingTransaction,
        openEditTxModal,
        closeEditTxModal,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addWallet,
        updateWallet,
        deleteWallet,
        transferBetweenWallets,
        addCertificate,
        updateCertificate,
        deleteCertificate,
        manuallyCollectCertificateYield,
        updateSalarySettings,
        claimSalaryManually,
        updateSettings,
        addGoal,
        updateGoal,
        deleteGoal,
        contributeToGoal,
        withdrawFromGoal,
        addRecurringBill,
        updateRecurringBill,
        deleteRecurringBill,
        payBillManually,
        addDebt,
        updateDebt,
        deleteDebt,
        recordDebtPayment,
        addAsset,
        updateAsset,
        deleteAsset,
        updateAllAssetPrices,
        exportStatementCSV,
        printStatement,
        resetToDemoData,
        clearAllData,
        fixDuplicateCertificateYields,
        exportBackupJSON,
        importBackupJSON,
        dismissNotification,
        handleIncomingFinancialMessage,
        simulateIncomingMessage,
        isAutoSyncActive,
        totalLiquidBalance,
        totalCertificatesPrincipal,
        totalGoldValue,
        totalCurrenciesValue,
        totalAssetsValue,
        totalDebtsOwedToMe,
        totalDebtsIOwe,
        totalNetWorth,
        monthlyExpectedCertYield,
        currentMonthExpenses,
        currentMonthIncome,
        totalMonthlyBills,
        totalPaidBillsThisMonth,
        totalPendingBillsThisMonth,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
