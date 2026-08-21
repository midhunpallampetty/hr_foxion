"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { CreditSalaryModal } from "@/components/employer/CreditSalaryModal";
import { SkeletonList } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Toast } from "@/components/ui/Toast";
import { formatCurrency } from "@/lib/salary";
import {
  IndianRupee,
  CheckCircle2,
  Calendar,
  CreditCard,
  Plus,
  History,
  Building2,
  Search,
} from "lucide-react";

interface SalaryItem {
  employeeDbId: string;
  employeeId: string;
  employeeName: string;
  officeName: string;
  monthlySalary: number;
  attendanceDays: number;
  earnedAmount: number;
  creditedAmount: number;
  remainingAmount: number;
  status: "PENDING" | "PARTIAL" | "PAID";
  isOverdue?: boolean;
  dueStatusText?: string;
  salaryPeriodId?: string;
  paymentHistory: Array<{
    id: string;
    amount: number;
    creditedAt: string;
    transactionReference: string;
    note?: string;
  }>;
}

export default function EmployerSalaryManagement() {
  const [salaryList, setSalaryList] = useState<SalaryItem[]>([]);
  const [periodLabel, setPeriodLabel] = useState("");
  const [periodId, setPeriodId] = useState("");
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmp, setSelectedEmp] = useState<SalaryItem | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function fetchSalaryData() {
    try {
      const res = await fetch("/api/salary/period");
      const data = await res.json();
      if (res.ok) {
        setSalaryList(data.salaryList || []);
        setPeriodLabel(data.periodLabel || "");
        if (data.currentPeriod?.id) setPeriodId(data.currentPeriod.id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSalaryData();
  }, []);

  const totalPayroll = salaryList.reduce((acc, item) => acc + item.earnedAmount, 0);
  const totalCredited = salaryList.reduce((acc, item) => acc + item.creditedAmount, 0);
  const totalPending = Math.max(0, totalPayroll - totalCredited);

  const filteredSalaryList = salaryList.filter((item) =>
    item.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.employeeId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell role="ADMIN">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Payroll Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Attendance-calculated payroll dispatches & payouts
            </p>
          </div>

          {periodLabel && (
            <div className="inline-flex items-center px-3 py-1.5 bg-white border border-slate-200 rounded-full text-xs font-semibold text-slate-700 shadow-subtle self-start sm:self-auto">
              <Calendar className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
              <span>{periodLabel}</span>
            </div>
          )}
        </div>

        {/* Summary Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Total Payroll
            </span>
            <span className="text-lg sm:text-xl font-black text-slate-900 mt-1 block truncate">
              {formatCurrency(totalPayroll)}
            </span>
          </div>

          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Credited
            </span>
            <span className="text-lg sm:text-xl font-black text-emerald-700 mt-1 block truncate">
              {formatCurrency(totalCredited)}
            </span>
          </div>

          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Pending
            </span>
            <span className="text-lg sm:text-xl font-black text-amber-700 mt-1 block truncate">
              {formatCurrency(totalPending)}
            </span>
          </div>
        </div>

        {/* Search employee input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee payroll..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 shadow-subtle"
          />
        </div>

        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}

        {/* Salary Items List */}
        {loading ? (
          <SkeletonList count={5} />
        ) : filteredSalaryList.length === 0 ? (
          <EmptyState
            icon={IndianRupee}
            title="No salary records"
            description="No employee salary records found for this period."
          />
        ) : (
          <div className="space-y-3">
            {filteredSalaryList.map((item) => (
              <div
                key={item.employeeDbId}
                className="saas-card p-4 space-y-3 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-100 text-brand-700 flex items-center justify-center font-bold text-sm shrink-0">
                      {item.employeeName.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 leading-tight">
                          {item.employeeName}
                        </h4>
                        <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">
                          {item.employeeId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {item.officeName} • {item.attendanceDays} days present
                      </p>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      item.status === "PAID"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : item.status === "PARTIAL"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : item.isOverdue
                        ? "bg-rose-50 text-rose-700 border-rose-200"
                        : "bg-amber-50 text-amber-700 border-amber-200"
                    }`}
                  >
                    {item.dueStatusText || item.status}
                  </span>
                </div>

                {/* Salary breakdown stats */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-150">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Earned</span>
                    <strong className="text-slate-900 text-xs sm:text-sm mt-0.5 block">
                      {formatCurrency(item.earnedAmount)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Credited</span>
                    <strong className="text-emerald-700 text-xs sm:text-sm mt-0.5 block">
                      {formatCurrency(item.creditedAmount)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Pending</span>
                    <strong className="text-amber-700 text-xs sm:text-sm mt-0.5 block">
                      {formatCurrency(item.remainingAmount)}
                    </strong>
                  </div>
                </div>

                {/* Credit action button */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-medium text-slate-500">
                    Base: {formatCurrency(item.monthlySalary)}/mo
                  </span>
                  <button
                    onClick={() => setSelectedEmp(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-bold text-xs rounded-xl shadow-sm transition"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Credit Salary</span>
                  </button>
                </div>

                {/* Transaction history logs */}
                {item.paymentHistory.length > 0 && (
                  <div className="border-t border-slate-100 pt-2 space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <History className="w-3 h-3 text-slate-400" /> Payout Credits History
                    </span>
                    {item.paymentHistory.map((pmt) => (
                      <div
                        key={pmt.id}
                        className="flex items-center justify-between text-xs bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-emerald-700">
                            {formatCurrency(pmt.amount)}
                          </span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            • {new Date(pmt.creditedAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                          Ref: {pmt.transactionReference}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Credit Salary Modal */}
        {selectedEmp && (
          <CreditSalaryModal
            isOpen={!!selectedEmp}
            onClose={() => setSelectedEmp(null)}
            employeeName={selectedEmp.employeeName}
            employeeDbId={selectedEmp.employeeDbId}
            salaryPeriodId={selectedEmp.salaryPeriodId || periodId}
            periodLabel={periodLabel}
            earnedAmount={selectedEmp.earnedAmount}
            creditedAmount={selectedEmp.creditedAmount}
            remainingAmount={selectedEmp.remainingAmount}
            onSuccess={() => {
              setToast({ type: "success", message: "Salary credited successfully!" });
              fetchSalaryData();
            }}
          />
        )}
      </div>
    </AppShell>
  );
}
