import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Lock, Delete, Fingerprint, ShieldCheck } from 'lucide-react';

export const AppLockOverlay: React.FC = () => {
  const { isAppLocked, unlockApp, settings } = useApp();
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isAppLocked) return null;

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    const nextPin = pin + digit;
    setPin(nextPin);
    setErrorMsg('');

    if (nextPin.length === 4) {
      setTimeout(() => {
        const success = unlockApp(nextPin);
        if (!success) {
          setErrorMsg('رمز PIN غير صحيح، حاول مجدداً');
          setPin('');
        }
      }, 150);
    }
  };

  const handleDelete = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMsg('');
  };

  const handleBiometric = () => {
    // Immediate simulated or webauthn unlock
    if (window.PublicKeyCredential) {
      unlockApp(settings.security?.pinCode || '');
    } else {
      setErrorMsg('البصمة غير مدعومة على هذا المتصفح');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-[#0b0e14] flex flex-col items-center justify-between p-6 select-none font-sans transition-colors duration-200">
      <div className="w-full max-w-xs flex flex-col items-center pt-12">
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-4 shadow-lg shadow-emerald-500/10">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 dark:text-white">تطبيق فلوسي محمي</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">أدخل رمز PIN المكون من 4 أرقام للمتابعة</p>

        {/* PIN Dots */}
        <div className="flex items-center gap-4 mt-8">
          {[0, 1, 2, 3].map((idx) => {
            const isFilled = pin.length > idx;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-200 ${
                  isFilled
                    ? 'bg-emerald-500 dark:bg-emerald-400 scale-110 shadow-sm shadow-emerald-400/50'
                    : 'bg-slate-200 dark:bg-white/10 border border-slate-300 dark:border-white/20'
                }`}
              />
            );
          })}
        </div>

        {errorMsg && (
          <p className="text-xs font-bold text-rose-500 dark:text-rose-400 mt-4 animate-shake">
            {errorMsg}
          </p>
        )}
      </div>

      {/* Numeric Keypad */}
      <div className="w-full max-w-xs pb-10">
        <div className="grid grid-cols-3 gap-4" dir="ltr">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="h-16 rounded-2xl bg-white hover:bg-slate-100 dark:bg-[#141b27] dark:hover:bg-[#1a2332] active:scale-95 text-slate-800 dark:text-white font-black text-2xl border border-slate-200/80 dark:border-white/[0.06] transition-all flex items-center justify-center shadow-sm"
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            onClick={handleBiometric}
            className="h-16 rounded-2xl bg-slate-100/70 hover:bg-slate-200 dark:bg-[#141b27]/60 dark:hover:bg-[#1a2332] active:scale-95 text-emerald-600 dark:text-emerald-400 border border-slate-200/80 dark:border-white/[0.06] transition-all flex items-center justify-center"
            title="بصمة الإصبع"
          >
            <Fingerprint className="w-7 h-7" />
          </button>
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-16 rounded-2xl bg-white hover:bg-slate-100 dark:bg-[#141b27] dark:hover:bg-[#1a2332] active:scale-95 text-slate-800 dark:text-white font-black text-2xl border border-slate-200/80 dark:border-white/[0.06] transition-all flex items-center justify-center shadow-sm"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="h-16 rounded-2xl bg-slate-100/70 hover:bg-slate-200 dark:bg-[#141b27]/60 dark:hover:bg-[#1a2332] active:scale-95 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white border border-slate-200/80 dark:border-white/[0.06] transition-all flex items-center justify-center"
            title="مسح"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        <div className="text-center mt-6">
          <span className="text-[11px] text-slate-500 font-medium flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500/70" />
            بياناتك مشفرة ومحفوظة محلياً على جهازك
          </span>
        </div>
      </div>
    </div>
  );
};
