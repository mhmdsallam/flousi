import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Zap,
  Radio,
  CheckCircle2,
  Copy,
  Check,
  Send,
  Smartphone,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  HelpCircle,
  Download,
  Bell,
  MessageSquare,
  ShieldCheck,
  AlertTriangle,
  ExternalLink,
} from 'lucide-react';
import { parseFinancialMessage } from '../../utils/smsParser';
import { formatCurrency } from '../../utils/finance';

export const AutoSyncView: React.FC = () => {
  const { simulateIncomingMessage, settings, wallets } = useApp();

  const [testText, setTestText] = useState(
    'تم تحويل مبلغ 450.00 جم بنجاح من حسابك إلى محمد علي عبر إنستاباي'
  );
  const [copied, setCopied] = useState(false);
  const [isNativeApp, setIsNativeApp] = useState(false);
  const [isNotifActive, setIsNotifActive] = useState<boolean | null>(null);
  const [isSmsActive, setIsSmsActive] = useState<boolean | null>(null);

  // Detect Native Android Wrapper environment
  useEffect(() => {
    const bridge = (window as any).AndroidBridge;
    if (typeof bridge !== 'undefined' && bridge.isNativeApp) {
      setIsNativeApp(true);
      if (bridge.isNotificationServiceEnabled) {
        setIsNotifActive(bridge.isNotificationServiceEnabled());
      }
      if (bridge.isSmsPermissionGranted) {
        setIsSmsActive(bridge.isSmsPermissionGranted());
      }
    }
  }, []);

  const handleOpenNotificationSettings = () => {
    const bridge = (window as any).AndroidBridge;
    if (bridge && bridge.openNotificationSettings) {
      bridge.openNotificationSettings();
    }
  };

  const handleOpenAppDetailsSettings = () => {
    const bridge = (window as any).AndroidBridge;
    if (bridge && bridge.openAppDetailsSettings) {
      bridge.openAppDetailsSettings();
    }
  };

  const handleRequestSmsPermissions = () => {
    const bridge = (window as any).AndroidBridge;
    if (bridge && bridge.requestSmsPermissions) {
      bridge.requestSmsPermissions();
    }
  };

  // The dynamic server URL (works on local network and via mobile data)
  const webhookUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/webhook/notification`
      : 'https://cash-eta-one.vercel.app/api/webhook/notification';

  const parseResult = parseFinancialMessage(testText);

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestNow = () => {
    if (!testText.trim()) return;
    simulateIncomingMessage(testText);
  };

  const sampleMessages = [
    {
      title: '⚡ إنستاباي (تحويل ومصروف)',
      text: 'تم تحويل مبلغ 350.00 جم بنجاح من حسابك إلى أحمد محمود عبر إنستاباي',
    },
    {
      title: '⚡ إنستاباي (استلام ودخل)',
      text: 'تم استلام مبلغ 1,200.00 جم في حسابك من سارة علي عبر إنستاباي بنجاح',
    },
    {
      title: '📱 فودافون كاش (تحويل ومصروف)',
      text: 'تم تحويل 180 جنيه لرقم 01023456789. مصاريف الخدمة 1 جنيه. رصيدك المتبقي 1350 جنيه.',
    },
    {
      title: '🏦 البنك الأهلي (سحب مشتريات)',
      text: 'تم خصم مبلغ 450.00 EGP من حسابك رقم ... لدى كارفور المعادي. الرصيد المتاح 24,150.00 EGP',
    },
    {
      title: '🏦 بنك مصر (إيداع مرتب)',
      text: 'تم إضافة مبلغ 18,000.00 جم لحسابكم طرف بنك مصر - مرتب شهر نوفمبر',
    },
  ];

  return (
    <div className="space-y-5 pb-20 md:pb-8">
      {/* 1. Android APK Spotlight Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-6 border border-emerald-500/30 shadow-xl shadow-emerald-950/20">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>الحل الذكي المباشر بدون تعقيد</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              📱 تطبيق أندرويد الرسمي المباشر (APK)
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              تطبيق أندرويد كامل وسريع، مزود بخدمة خلفية مدمجة تستمع لإشعارات إنستاباي وفودافون كاش والبنوك وتحدث محفظتك ومصاريفك لحظياً في ثوانٍ معدودة بدون أي تدخل منك.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
            <a
              href="/flousi.apk"
              download="flousi.apk"
              className="px-5 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/25 active:scale-95 flex items-center justify-center gap-2.5 text-center"
            >
              <Download className="w-5 h-5 stroke-[2.5]" />
              <span>تحميل تطبيق فلوسي APK</span>
            </a>
          </div>
        </div>

        {/* If Native APK detected inside WebView */}
        {isNativeApp ? (
          <div className="mt-5 pt-5 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Bell className="w-5 h-5 text-emerald-400" />
                <div>
                  <div className="text-xs font-bold">صلاحية قراءة الإشعارات</div>
                  <div className="text-[11px] text-slate-400">
                    {isNotifActive ? '✅ مفعلة وتعمل بالخلفية' : '⚠️ بحاجة للتفعيل في النظام'}
                  </div>
                </div>
              </div>
              {!isNotifActive && (
                <button
                  onClick={handleOpenNotificationSettings}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-extrabold hover:bg-emerald-400 transition-colors"
                >
                  تفعيل الآن
                </button>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-5 h-5 text-teal-400" />
                <div>
                  <div className="text-xs font-bold">صلاحية قراءة رسائل SMS البنكية</div>
                  <div className="text-[11px] text-slate-400">
                    {isSmsActive ? '✅ مفعلة' : 'اختيارية للرسائل النصية'}
                  </div>
                </div>
              </div>
              {!isSmsActive && (
                <button
                  onClick={handleRequestSmsPermissions}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors"
                >
                  طلب الصلاحية
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* 2. Step-by-Step Guide for the APK & Restricted Settings */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-none space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              طريقة التثبيت وتشغيل الالتقاط التلقائي في 3 خطوات
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              خطوات سريعة لضمان قراءة إشعارات إنستاباي وفودافون كاش بكل أمان وخصوصية تامة على جهازك
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-4 bg-slate-50 dark:bg-[#181f2c] rounded-2xl border border-slate-200/80 dark:border-white/[0.05] space-y-2">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-black flex items-center justify-center text-xs">
              1
            </span>
            <h4 className="font-bold text-slate-900 dark:text-white text-xs">تثبيت ملف الـ APK</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              اضغط على زر <strong>تحميل تطبيق فلوسي APK</strong> أعلاه وثبت الملف. إذا ظهر تنبيه "تثبيت من مصادر غير معروفة"، اضغط سماح.
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-[#181f2c] rounded-2xl border border-slate-200/80 dark:border-white/[0.05] space-y-2">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-black flex items-center justify-center text-xs">
              2
            </span>
            <h4 className="font-bold text-slate-900 dark:text-white text-xs">تفعيل الوصول للإشعارات</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              افتح التطبيق، ثم ادخل على إعدادات الهاتف &gt; <strong>الوصول إلى الإشعارات (Notification Access)</strong> وفعّل المفتاح أمام تطبيق <strong>فلوسي</strong>.
            </p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-[#181f2c] rounded-2xl border border-slate-200/80 dark:border-white/[0.05] space-y-2">
            <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-black flex items-center justify-center text-xs">
              3
            </span>
            <h4 className="font-bold text-slate-900 dark:text-white text-xs">تحديث الأرصدة التلقائي</h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              مبروك! بمجرد استلام أي تحويل أو دفع عبر إنستاباي أو المحافظ الإلكترونية، سيتم تسجيل العملية وتحديث رصيد محفظتك أوتوماتيكياً!
            </p>
          </div>
        </div>

        {/* Tip for Android 13 & 14 Restricted Settings */}
        <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-xs text-amber-800 dark:text-amber-300 space-y-1">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>ملاحظة لمستخدمي أندرويد 13 و 14 الحديث (الإعدادات المقيدة - Restricted Settings):</span>
          </div>
          <p className="text-[11px] leading-relaxed pr-6 text-slate-600 dark:text-slate-300">
            في أندرويد 13 و 14، إن ظهر خيار الإشعارات رمادياً غير قابل للنقر: اذهب إلى <strong>إعدادات الهاتف &gt; التطبيقات &gt; فلوسي</strong>، ثم اضغط على <strong>الثلاث نقاط (⋮) في أعلى الشاشة</strong> واختر <strong>"السماح بالإعدادات المقيدة" (Allow restricted settings)</strong>، ثم ارجع وفعّل الصلاحية بكل بساطة.
          </p>
        </div>
      </div>

      {/* 3. Status Banner & Webhook for Alternate Apps */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                خدمة الـ Webhook والمزامنة الخارجية
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Radio className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>رابط الاستقبال المباشر (Webhook API)</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl leading-relaxed">
              إذا كنت تفضل استخدام تطبيقات خارجية مثل MacroDroid أو Tasker أو Automate لإرسال الإشعارات.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-[#181f2c] p-3 rounded-2xl border border-slate-200/80 dark:border-white/[0.05] text-right">
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-bold mb-1">Webhook URL:</span>
            <div className="flex items-center gap-2">
              <code className="text-xs font-mono text-emerald-700 dark:text-emerald-300 bg-white dark:bg-[#0d1117] px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/[0.08] select-all">
                {webhookUrl}
              </code>
              <button
                onClick={handleCopyUrl}
                className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors shadow-xs"
                title="نسخ الرابط"
              >
                {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Message Testing Tool */}
      <div className="p-5 rounded-3xl bg-white dark:bg-[#121721] border border-slate-200/90 dark:border-white/[0.07] shadow-sm shadow-slate-200/50 dark:shadow-none space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white">
            تجربة قراءة وتصنيف الرسائل فورياً
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            الصق أي رسالة بنكية أو إشعار تحويل للتأكد من استخراج المبلغ وتحديد المحفظة المناسبة:
          </p>
        </div>

        {/* Quick sample buttons */}
        <div className="flex flex-wrap gap-2">
          {sampleMessages.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setTestText(sample.text)}
              className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-white transition-all text-right shadow-xs"
            >
              {sample.title}
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="relative">
          <textarea
            value={testText}
            onChange={(e) => setTestText(e.target.value)}
            rows={3}
            placeholder="الصق نص الرسالة هنا..."
            className="w-full p-3.5 bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-white/[0.08] rounded-2xl text-xs text-slate-800 dark:text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 font-mono resize-none"
          />
        </div>

        {/* Extraction Preview */}
        {parseResult.isFinancial ? (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>تم التعرف على معاملة مالية بنجاح!</span>
              </span>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  parseResult.type === 'income'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-500 text-white'
                }`}
              >
                {parseResult.type === 'income' ? 'دخل (+)' : 'مصروف (-)'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 bg-white dark:bg-[#121721] rounded-xl border border-slate-200/80 dark:border-white/[0.05]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">المبلغ المستخرج</div>
                <div className="text-sm font-black text-slate-900 dark:text-white mt-0.5">
                  {formatCurrency(parseResult.amount, settings.currency)}
                </div>
              </div>

              <div className="p-2.5 bg-white dark:bg-[#121721] rounded-xl border border-slate-200/80 dark:border-white/[0.05]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">المحفظة المستهدفة</div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                  {parseResult.sourceApp || parseResult.detectedBank || (parseResult.walletType === 'vodafone_cash' ? 'فودافون كاش' : 'محفظة بنكية')}
                </div>
              </div>

              <div className="p-2.5 bg-white dark:bg-[#121721] rounded-xl border border-slate-200/80 dark:border-white/[0.05]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">التصنيف المقترح</div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                  {parseResult.category}
                </div>
              </div>

              <div className="p-2.5 bg-white dark:bg-[#121721] rounded-xl border border-slate-200/80 dark:border-white/[0.05]">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">الرصيد المتبقي (إن وجد)</div>
                <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">
                  {parseResult.extractedBalance
                    ? formatCurrency(parseResult.extractedBalance, settings.currency)
                    : 'غير مذكور'}
                </div>
              </div>
            </div>

            <button
              onClick={handleTestNow}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-extrabold rounded-xl shadow-sm text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>تسجيل هذه المعاملة وتحديث الرصيد الآن تجريبياً</span>
            </button>
          </div>
        ) : (
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400 text-center">
            ⚠️ النص الحالي لم يتم التعرف على مبالغ أو صيغة بنكية فيه. يرجى تجربة أحد النماذج أعلاه.
          </div>
        )}
      </div>
    </div>
  );
};
