"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { formatCurrency } from "@/lib/salary";
import { IndianRupee, CreditCard, Check, Loader2, Calendar } from "lucide-react";

interface CreditSalaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeName: string;
  employeeDbId: string;
  salaryPeriodId: string;
  periodLabel: string;
  earnedAmount: number;
  creditedAmount: number;
  remainingAmount: number;
  onSuccess: () => void;
}

export const CreditSalaryModal: React.FC<CreditSalaryModalProps> = ({
  isOpen,
  onClose,
  employeeName,
  employeeDbId,
  salaryPeriodId,
  periodLabel,
  earnedAmount,
  creditedAmount,
  remainingAmount,
  onSuccess,
}) => {
  const [amount, setAmount] = useState<string>(remainingAmount.toString());
  const [creditedAt, setCreditedAt] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    setAmount(remainingAmount > 0 ? remainingAmount.toString() : "0");
  }, [remainingAmount]);

  const handleConfirmCredit = async () => {
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) {
      setToast({ type: "error", message: "Please enter a valid credit amount." });
      return;
    }

    if (!reference || !reference.trim()) {
      setToast({
        type: "error",
        message: "Transaction reference / UTR number is required.",
      });
      return;
    }

    if (!creditedAt) {
      setToast({ type: "error", message: "Please select payment credit date." });
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      const res = await fetch("/api/salary/credit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeDbId,
          salaryPeriodId,
          amount: numAmount,
          creditedAt,
          transactionReference: reference.trim(),
          note: note ? note.trim() : undefined,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setToast({ type: "error", message: data.error || "Failed to credit salary" });
        return;
      }

      setToast({ type: "success", message: "Salary credited successfully!" });
      setTimeout(() => {
        onSuccess();
        onClose();
        setReference("");
        setNote("");
      }, 800);
    } catch (e) {
      setLoading(false);
      setToast({ type: "error", message: "Network error processing payout." });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Credit Salary"
      subtitle={`Employee: ${employeeName}`}
    >
      <div className="space-y-4">
        {/* Period & Earnings Summary Card */}
        <div className="saas-card p-4 space-y-3 bg-slate-50 border border-slate-200">
          <div className="flex items-center justify-between text-xs border-b border-slate-200 pb-2">
            <span className="font-semibold text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>Salary period:</span>
            </span>
            <span className="font-bold text-slate-900">{periodLabel || "Current Month"}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">Earned</span>
              <strong className="text-slate-900 text-sm mt-0.5 block">
                {formatCurrency(earnedAmount)}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">Already Credited</span>
              <strong className="text-emerald-700 text-sm mt-0.5 block">
                {formatCurrency(creditedAmount)}
              </strong>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block">Remaining</span>
              <strong className="text-amber-700 text-sm mt-0.5 block">
                {formatCurrency(remainingAmount)}
              </strong>
            </div>
          </div>
        </div>

        {/* Input Fields */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Payment Credit Date <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={creditedAt}
              onChange={(e) => setCreditedAt(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Amount to Credit (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 6000"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-base font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Transaction Reference / UTR Number <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="e.g. UTR / NEFT / Txn Ref # 9874102"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Note (Optional)
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Partial dispatch for August"
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={handleConfirmCredit}
          disabled={loading}
          className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Processing Credit...</span>
            </>
          ) : (
            <>
              <Check className="w-4 h-4 stroke-[3px]" />
              <span>Confirm Salary Credit</span>
            </>
          )}
        </button>

        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </Modal>
  );
};
