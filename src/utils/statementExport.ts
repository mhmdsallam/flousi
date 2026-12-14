import { Transaction, Wallet, AppSettings } from '../types';
import { formatCurrency, formatArabicDate } from './finance';

/**
 * Export Transactions as UTF-8 CSV with BOM (Excel-compatible)
 */
export const exportTransactionsCSV = (
  transactions: Transaction[],
  wallets: Wallet[],
  currency: string = 'ج.م',
  fileName?: string
) => {
  const headers = ['المعرف', 'التاريخ والوقت', 'النوع', 'التصنيف', 'المبلغ', 'العملة', 'المحفظة', 'ملاحظات'];

  const rows = transactions.map((t) => {
    const wallet = wallets.find((w) => w.id === t.walletId);
    const toWallet = t.toWalletId ? wallets.find((w) => w.id === t.toWalletId) : null;
    const typeArabic =
      t.type === 'expense' ? 'مصروف' : t.type === 'income' ? 'دخل' : 'تحويل';
    const walletName = t.type === 'transfer' && toWallet
      ? `من ${wallet?.name || ''} إلى ${toWallet.name}`
      : wallet?.name || '';

    return [
      `"${t.id}"`,
      `"${new Date(t.date).toLocaleString('ar-EG')}"`,
      `"${typeArabic}"`,
      `"${t.category}"`,
      t.amount,
      `"${currency}"`,
      `"${walletName}"`,
      `"${(t.note || '').replace(/"/g, '""')}"`,
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', fileName || `flousi_statement_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Open a beautifully formatted printable HTML / PDF statement
 */
export const printMonthlyStatement = (
  monthKey: string, // YYYY-MM
  transactions: Transaction[],
  wallets: Wallet[],
  settings: AppSettings,
  totalNetWorth: number
) => {
  const monthTxs = transactions.filter((t) => t.date.startsWith(monthKey));
  const totalExpense = monthTxs
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const totalIncome = monthTxs
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const netSavings = totalIncome - totalExpense;

  const [year, month] = monthKey.split('-');
  const dateObj = new Date(parseInt(year), parseInt(month) - 1, 1);
  const monthName = dateObj.toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' });

  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('يرجى السماح بالنوافذ المنبثقة لطباعة كشف الحساب.');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="UTF-8">
      <title>كشف حساب مالي - ${monthName}</title>
      <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet">
      <style>
        * { box-sizing: border-box; font-family: 'Cairo', system-ui, sans-serif; }
        body { background: #fff; color: #0f172a; margin: 0; padding: 24px; font-size: 13px; line-height: 1.5; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 16px; margin-bottom: 24px; }
        .brand { display: flex; align-items: center; gap: 10px; }
        .logo { width: 36px; height: 36px; background: #10b981; color: #fff; font-size: 20px; font-weight: 900; display: flex; align-items: center; justify-content: center; border-radius: 8px; }
        .title { font-size: 22px; font-weight: 900; margin: 0; }
        .meta { text-align: left; font-size: 11px; color: #64748b; }
        .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
        .kpi { padding: 14px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
        .kpi-label { font-size: 11px; color: #64748b; font-weight: 600; margin-bottom: 4px; }
        .kpi-value { font-size: 16px; font-weight: 800; }
        .expense { color: #e11d48; }
        .income { color: #059669; }
        .savings { color: #2563eb; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th { background: #f1f5f9; padding: 10px 12px; text-align: right; font-weight: 700; font-size: 11px; border-bottom: 2px solid #cbd5e1; }
        td { padding: 9px 12px; border-bottom: 1px solid #e2e8f0; font-size: 12px; }
        .amount-td { font-weight: 800; text-align: left; direction: ltr; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; }
        .badge-exp { background: #ffe4e6; color: #e11d48; }
        .badge-inc { background: #d1fae5; color: #059669; }
        .badge-trf { background: #dbeafe; color: #2563eb; }
        .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">
          <div class="logo">فـ</div>
          <div>
            <h1 class="title">كشف حساب شهري - تطبيق فلوسي</h1>
            <span style="font-size: 12px; color: #64748b;">حساب: ${settings.userName || 'المستخدم'} • لشهر ${monthName}</span>
          </div>
        </div>
        <div class="meta">
          <div>تاريخ الإصدار: ${new Date().toLocaleDateString('ar-EG')}</div>
          <div>عدد المعاملات: ${monthTxs.length}</div>
        </div>
      </div>

      <div class="kpis">
        <div class="kpi">
          <div class="kpi-label">إجمالي المصاريف</div>
          <div class="kpi-value expense">${formatCurrency(totalExpense, settings.currency)}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">إجمالي الدخل</div>
          <div class="kpi-value income">${formatCurrency(totalIncome, settings.currency)}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">صافي الوفر</div>
          <div class="kpi-value savings">${formatCurrency(netSavings, settings.currency)}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">صافي الثروة الحالي</div>
          <div class="kpi-value">${formatCurrency(totalNetWorth, settings.currency)}</div>
        </div>
      </div>

      <h3 style="margin-bottom: 8px; font-size: 14px;">تفاصيل المعاملات والعمليات</h3>
      ${
        monthTxs.length === 0
          ? '<p style="text-align: center; color: #94a3b8; padding: 24px;">لا توجد معاملات مسجلة في هذا الشهر.</p>'
          : `<table>
              <thead>
                <tr>
                  <th>التاريخ</th>
                  <th>التصنيف</th>
                  <th>النوع</th>
                  <th>المحفظة / الحساب</th>
                  <th>الملاحظات</th>
                  <th style="text-align: left;">المبلغ</th>
                </tr>
              </thead>
              <tbody>
                ${monthTxs
                  .map((t) => {
                    const w = wallets.find((item) => item.id === t.walletId);
                    const toW = t.toWalletId ? wallets.find((item) => item.id === t.toWalletId) : null;
                    const isExp = t.type === 'expense';
                    const isInc = t.type === 'income';
                    const badgeClass = isExp ? 'badge-exp' : isInc ? 'badge-inc' : 'badge-trf';
                    const typeLabel = isExp ? 'مصروف' : isInc ? 'دخل' : 'تحويل';
                    const wName = t.type === 'transfer' && toW ? `${w?.name} ⬅️ ${toW.name}` : w?.name || '';
                    const amtSign = isExp ? '- ' : isInc ? '+ ' : '';
                    const amtClass = isExp ? 'expense' : isInc ? 'income' : 'savings';

                    return `
                      <tr>
                        <td>${formatArabicDate(t.date)}</td>
                        <td><strong>${t.category}</strong></td>
                        <td><span class="badge ${badgeClass}">${typeLabel}</span></td>
                        <td>${wName}</td>
                        <td style="color: #64748b;">${t.note || '-'}</td>
                        <td class="amount-td ${amtClass}">${amtSign}${formatCurrency(t.amount, settings.currency)}</td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>`
      }

      <div class="footer">
        <div>تم التطوير بواسطة: <strong>محمد سلام (Mohamed Sallam)</strong> • 01014698287</div>
        <div>تطبيق فلوسي لإدارة الحسابات الشخصية</div>
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 300);
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
};
