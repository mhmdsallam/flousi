import React, { useState, useEffect } from 'react';
import { WifiOff, Wifi, X } from 'lucide-react';

export const OfflineBanner: React.FC = () => {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showRestored, setShowRestored] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      setIsDismissed(false);
      setShowRestored(true);
      const timer = setTimeout(() => {
        setShowRestored(false);
      }, 4000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOffline(true);
      setIsDismissed(false);
      setShowRestored(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (showRestored) {
    return (
      <div className="fixed top-2 left-1/2 -translate-x-1/2 z-50 animate-fadeIn">
        <div className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow-xl flex items-center gap-2 border border-emerald-400/40">
          <Wifi className="w-4 h-4 text-emerald-200 animate-pulse" />
          <span>تمت استعادة الاتصال بالإنترنت</span>
        </div>
      </div>
    );
  }

  if (isOffline && !isDismissed) {
    return (
      <div className="sticky top-0 z-40 bg-amber-500/95 text-slate-950 px-4 py-2 text-xs font-bold shadow-md transition-all">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0 text-slate-950" />
            <span>
              أنت الآن في وضع عدم الاتصال (Offline) • يمكنك تسجيل مصاريفك ومعاملاتك بشكل طبيعي وستحفظ محلياً على جهازك.
            </span>
          </div>
          <button
            onClick={() => setIsDismissed(true)}
            className="p-1 hover:bg-black/10 rounded-lg text-slate-950 transition-colors"
            title="إخفاء التنبيه"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  return null;
};
