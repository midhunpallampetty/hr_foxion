"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { AttendanceButton } from "@/components/attendance/AttendanceButton";
import { SkeletonCard } from "@/components/ui/SkeletonLoader";
import { formatCurrency } from "@/lib/salary";
import {
  UserCheck,
  CalendarCheck,
  IndianRupee,
  MapPin,
  Clock,
  ArrowRight,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

export default function EmployeeDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [attendanceToday, setAttendanceToday] = useState<any>(null);
  const [salarySummary, setSalarySummary] = useState<any>(null);
  const [recentAttendance, setRecentAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadEmployeeDashboard() {
    try {
      const [meRes, attRes, salRes] = await Promise.all([
        fetch("/api/auth/me"),
        fetch("/api/attendance/history"),
        fetch("/api/salary/period"),
      ]);

      const meData = await meRes.json();
      const attData = await attRes.json();
      const salData = await salRes.json();

      if (meRes.ok) setProfile(meData.user);

      if (attRes.ok && attData.records) {
        setRecentAttendance(attData.records.slice(0, 4));
        const todayStr = new Date().toISOString().split("T")[0];
        const todayRecord = attData.records.find(
          (r: any) => r.date === todayStr && r.status === "PRESENT"
        );
        setAttendanceToday(todayRecord || null);
      }

      if (salRes.ok && salData.currentPeriod) {
        setSalarySummary(salData.currentPeriod);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployeeDashboard();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const firstName = profile?.name ? profile.name.split(" ")[0] : profile?.email || "Employee";

  return (
    <AppShell role="EMPLOYEE" userName={profile?.name}>
      {loading ? (
        <div className="space-y-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={3} />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header Greeting Banner */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {getGreeting()}, {firstName}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                EMP ID: <strong>{profile?.employeeId || "—"}</strong> • {profile?.office?.name || "Main Office"}
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-700 font-bold text-base shadow-sm">
              {firstName.charAt(0)}
            </div>
          </div>

          {/* Today's Attendance Card */}
          <div className="saas-card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Today's Attendance
              </h3>
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                  attendanceToday
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-700 border-amber-200"
                }`}
              >
                {attendanceToday ? "PRESENT" : "NOT MARKED"}
              </span>
            </div>

            {/* Attendance Action Component */}
            <AttendanceButton
              officeName={profile?.office?.name || "Kochi Office"}
              allowedRadius={profile?.office?.radiusMeters || 20}
              isAlreadyMarked={!!attendanceToday}
              todayRecord={attendanceToday}
              onSuccess={loadEmployeeDashboard}
            />
          </div>

          {/* Salary Summary Card */}
          {salarySummary && (
            <div className="saas-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Current Salary
                  </h3>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                      {formatCurrency(salarySummary.earnedAmount)}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold">Earned this month</span>
                  </div>
                </div>
                <Link
                  href="/my-salary"
                  className="p-2 text-brand-600 hover:bg-brand-50 rounded-xl transition flex items-center gap-1 text-xs font-semibold"
                >
                  <span>Details</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Progress bar for attendance */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span>Attendance Progress</span>
                  <span className="font-bold text-slate-900">
                    {salarySummary.attendanceDays} / 30 days
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-brand-600 h-2.5 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        (salarySummary.attendanceDays / 30) * 100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              {/* Salary Stats Breakdown Grid */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl">
                  <span className="text-[11px] font-medium text-slate-500 block">Credited</span>
                  <strong className="text-base font-bold text-emerald-700 mt-0.5 block">
                    {formatCurrency(salarySummary.creditedAmount)}
                  </strong>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl">
                  <span className="text-[11px] font-medium text-slate-500 block">Remaining</span>
                  <strong className="text-base font-bold text-amber-700 mt-0.5 block">
                    {formatCurrency(salarySummary.remainingAmount)}
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* Recent Attendance Log */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Recent Activity Log
              </h3>
              <Link
                href="/my-attendance"
                className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-0.5"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentAttendance.length === 0 ? (
              <div className="saas-card p-6 text-center text-xs text-slate-400">
                No check-in activity recorded yet.
              </div>
            ) : (
              <div className="space-y-2">
                {recentAttendance.map((rec) => (
                  <div
                    key={rec.id}
                    className="saas-card p-3.5 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <span className="font-bold text-slate-900 block">{rec.date}</span>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>
                          {new Date(rec.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="text-right space-y-1">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200 inline-block">
                        {rec.status}
                      </span>
                      <span className="text-[10px] text-slate-500 block font-medium">
                        {Math.round(rec.distanceFromOffice)}m from office
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
