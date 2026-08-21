"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { SkeletonCard } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency } from "@/lib/salary";
import {
  IndianRupee,
  CheckCircle2,
  Calculator,
  History,
  CreditCard,
  Calendar,
  Sparkles,
} from "lucide-react";

export default function MySalaryPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMySalary() {
      try {
        const res = await fetch("/api/salary/period");
        const json = await res.json();
        if (res.ok) setData(json);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchMySalary();
  }, []);

  const period = data?.currentPeriod;
  const payments = data?.payments || [];

  return (
    <AppShell role="EMPLOYEE">
      <div className="space-y-5">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Salary & Payroll
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Attendance-calculated monthly earnings and payout history
            </p>
          </div>
          <div className="inline-flex items-center px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-semibold text-slate-700 shadow-subtle self-start sm:self-auto">
            <Calendar className="w-3.5 h-3.5 text-slate-400 mr-1.5" />
            <span>Current Period: 1 Aug – 30 Aug</span>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            <SkeletonCard rows={3} />
            <SkeletonCard rows={2} />
          </div>
        ) : period ? (
          <div className="space-y-5">
            {/* Primary Earned Amount Banner */}
            <div className="saas-card p-6 bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white shadow-card space-y-4">
              <div className="flex items-center justify-between border-b border-slate-700/60 pb-3.5">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Earned Salary
                  </span>
                  <div className="text-3xl sm:text-4xl font-black text-emerald-400 tracking-tight mt-0.5">
                    {formatCurrency(period.earnedAmount)}
                  </div>
                </div>
                <span
                  className={`px-3 py-1 text-xs font-bold rounded-full border ${
                    period.status === "PAID"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                      : period.isOverdue
                      ? "bg-rose-500/30 text-rose-200 border-rose-500/40"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/30"
                  }`}
                >
                  {period.dueStatusText || period.status || "PENDING"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <span className="text-slate-400 text-xs font-medium block">
                    Credited Amount
                  </span>
                  <p className="text-lg font-extrabold text-sky-300 mt-0.5">
                    {formatCurrency(period.creditedAmount)}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400 text-xs font-medium block">
                    Remaining Pending
                  </span>
                  <p className="text-lg font-extrabold text-amber-300 mt-0.5">
                    {formatCurrency(period.remainingAmount)}
                  </p>
                </div>
              </div>
            </div>

            {/* Salary Calculation Breakdown */}
            <div className="saas-card p-5 space-y-3">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Calculator className="w-4 h-4 text-brand-600" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Payroll Breakdown
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Base Monthly Salary</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(data?.monthlySalary || 30000)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Attendance Days</span>
                  <span className="font-bold text-slate-900">
                    {period.attendanceDays} days
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Calculated Daily Rate</span>
                  <span className="font-bold text-slate-900">
                    {formatCurrency(period.dailySalary)} / day
                  </span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Credited to Date</span>
                  <span className="font-bold text-emerald-700">
                    {formatCurrency(period.creditedAmount)}
                  </span>
                </div>
                <div className="flex justify-between py-1.5 font-bold pt-1">
                  <span className="text-slate-900">Remaining Balance</span>
                  <span className="text-amber-700">
                    {formatCurrency(period.remainingAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Payment History */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
                Payment History
              </h3>

              {payments.length === 0 ? (
                <EmptyState
                  icon={CreditCard}
                  title="No payments credited yet"
                  description="When your employer credits salary payments to your account, they will appear here with transaction references."
                />
              ) : (
                <div className="space-y-2.5">
                  {payments.map((pmt: any) => (
                    <div
                      key={pmt.id}
                      className="saas-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center font-bold text-sm shrink-0">
                          <CreditCard className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-base font-black text-slate-900 leading-tight">
                            {formatCurrency(pmt.amount)}
                          </h4>
                          <p className="text-xs text-slate-500 font-medium mt-0.5">
                            Credited on{" "}
                            {new Date(pmt.creditedAt).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-3 text-xs border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0">
                        {pmt.transactionReference && (
                          <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
                            Ref: {pmt.transactionReference}
                          </span>
                        )}
                        <span className="text-xs font-bold px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200">
                          Credited
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={IndianRupee}
            title="Salary Period Unavailable"
            description="Your current salary period details could not be loaded."
          />
        )}
      </div>
    </AppShell>
  );
}
