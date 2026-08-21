"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

export interface ToastProps {
  type: "success" | "error" | "warning" | "info";
  message: string;
  details?: string;
  onClose?: () => void;
}

export const Toast: React.FC<ToastProps> = ({ type, message, details, onClose }) => {
  const styles = {
    success: "bg-emerald-50 text-emerald-950 border-emerald-200 shadow-sm",
    error: "bg-rose-50 text-rose-950 border-rose-200 shadow-sm",
    warning: "bg-amber-50 text-amber-950 border-amber-200 shadow-sm",
    info: "bg-blue-50 text-blue-950 border-blue-200 shadow-sm",
  };

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />,
    error: <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />,
    info: <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />,
  };

  return (
    <div className={`p-4 rounded-xl border flex items-start gap-3 transition-all animate-in fade-in slide-in-from-top-2 duration-200 ${styles[type]}`}>
      {icons[type]}
      <div className="flex-1 text-xs sm:text-sm">
        <p className="font-semibold text-slate-900">{message}</p>
        {details && <p className="mt-1 text-xs text-slate-600 leading-relaxed font-medium">{details}</p>}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-white/50 rounded-lg transition"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
