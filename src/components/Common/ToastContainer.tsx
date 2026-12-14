import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { notifications, dismissNotification } = useApp();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-50 flex flex-col gap-2 max-w-md mx-auto pointer-events-none">
      {notifications.map((n) => {
        const isSuccess = n.type === 'success';
        const isWarning = n.type === 'warning';
        const isError = n.type === 'error';

        const bg = isSuccess
          ? 'bg-white dark:bg-slate-900/95 border-emerald-500/30 dark:border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
          : isWarning
          ? 'bg-white dark:bg-slate-900/95 border-amber-500/30 dark:border-amber-500/40 text-amber-600 dark:text-amber-400'
          : isError
          ? 'bg-white dark:bg-slate-900/95 border-rose-500/30 dark:border-red-500/40 text-rose-600 dark:text-rose-400'
          : 'bg-white dark:bg-slate-900/95 border-blue-500/30 dark:border-cyan-500/40 text-blue-600 dark:text-cyan-400';

        const Icon = isSuccess
          ? CheckCircle2
          : isWarning
          ? AlertTriangle
          : isError
          ? XCircle
          : Info;

        return (
          <div
            key={n.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-xl dark:shadow-2xl backdrop-blur-md transition-all duration-300 animate-in fade-in slide-in-from-top-4 ${bg}`}
          >
            <div className="mt-0.5 shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 text-right">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{n.title}</h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">{n.message}</p>
            </div>
            <button
              onClick={() => dismissNotification(n.id)}
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg transition-colors shrink-0"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
