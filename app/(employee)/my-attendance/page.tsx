"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { SkeletonList } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { CalendarCheck, MapPin, Clock, Navigation, CheckCircle2, XCircle } from "lucide-react";

interface AttendanceItem {
  id: string;
  date: string;
  timestamp: string;
  status: string;
  distanceFromOffice: number;
  office: { name: string; address: string };
}

export default function MyAttendancePage() {
  const [records, setRecords] = useState<AttendanceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMyAttendance() {
      try {
        const res = await fetch("/api/attendance/history");
        const data = await res.json();
        if (res.ok) setRecords(data.records || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchMyAttendance();
  }, []);

  const presentCount = records.filter((r) => r.status === "PRESENT").length;
  const totalDays = Math.max(records.length, 1);
  const attendanceRate = Math.round((presentCount / 30) * 100);

  return (
    <AppShell role="EMPLOYEE">
      <div className="space-y-5">
        {/* Header section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Attendance History
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Verified GPS check-ins & location proximity logs
            </p>
          </div>
          <div className="inline-flex items-center px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-semibold text-slate-700 shadow-subtle self-start sm:self-auto">
            <span>Period: 1 Aug – 30 Aug</span>
          </div>
        </div>

        {/* Summary Stats Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Present
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 mt-1 block">
              {presentCount}
            </span>
          </div>

          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Absent
            </span>
            <span className="text-xl sm:text-2xl font-black text-rose-600 mt-1 block">
              {Math.max(0, 30 - presentCount)}
            </span>
          </div>

          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Rate
            </span>
            <span className="text-xl sm:text-2xl font-black text-brand-600 mt-1 block">
              {attendanceRate}%
            </span>
          </div>
        </div>

        {/* Attendance Timeline Log */}
        {loading ? (
          <SkeletonList count={5} />
        ) : records.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No attendance records"
            description="You haven't marked attendance yet this period. Tap 'Mark Attendance' when inside your assigned office radius."
          />
        ) : (
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              Check-in Timeline
            </h3>

            <div className="space-y-2.5">
              {records.map((item) => (
                <div
                  key={item.id}
                  className="saas-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">
                        {item.date}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {item.office?.name || "Assigned Office"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 text-xs pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        {new Date(item.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-150 font-semibold">
                      <Navigation className="w-3.5 h-3.5 text-brand-600" />
                      <span>{Math.round(item.distanceFromOffice)}m from office</span>
                    </div>

                    <span className="text-xs font-bold px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200">
                      Present
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
