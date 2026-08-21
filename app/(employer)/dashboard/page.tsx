"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { SkeletonCard } from "@/components/ui/SkeletonLoader";
import { formatCurrency } from "@/lib/salary";
import { useRouter } from "next/navigation";
import {
  Users,
  UserCheck,
  UserX,
  CalendarCheck,
  IndianRupee,
  Building2,
  UserPlus,
  KeyRound,
  ChevronRight,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import Link from "next/link";

export default function EmployerDashboard() {
  const router = useRouter();
  const [me, setMe] = useState<any>(null);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    lateToday: 0,
    pendingSalary: 0,
    periodLabel: "1 Aug – 30 Aug",
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [meRes, attRes, salRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/attendance/history"),
          fetch("/api/salary/period"),
        ]);

        const meData = await meRes.json();
        const attData = await attRes.json();
        const salData = await salRes.json();

        if (meRes.ok) setMe(meData.user);

        const totalEmp = attData.stats?.totalEmployees || 0;
        const present = attData.stats?.presentToday || 0;
        const absent = Math.max(0, totalEmp - present);

        setStats({
          totalEmployees: totalEmp,
          presentToday: present,
          absentToday: absent,
          lateToday: attData.stats?.lateToday || 0,
          pendingSalary: salData.totalPendingSalary || 0,
          periodLabel: salData.periodLabel || "",
        });
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const formattedDate = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const employerName = me?.name || me?.email || "Employer";
  const attendanceRate =
    stats.totalEmployees > 0
      ? Math.round((stats.presentToday / stats.totalEmployees) * 100)
      : 0;

  return (
    <AppShell role="ADMIN" userName={employerName}>
      {loading ? (
        <div className="space-y-4">
          <SkeletonCard rows={2} />
          <SkeletonCard rows={3} />
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header Greeting */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {getGreeting()}, {employerName.split(" ")[0]}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
                {formattedDate}
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm shadow-sm">
              {employerName.charAt(0)}
            </div>
          </div>

          {/* Compact Workforce & Payroll Summary Section */}
          <div className="grid grid-cols-2 gap-3">
            {/* Workforce Card */}
            <div className="saas-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Workforce
                </span>
                <Users className="w-4 h-4 text-brand-600" />
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight block">
                  {stats.totalEmployees} Employees
                </span>
                <p className="text-xs font-semibold text-slate-600 mt-1 flex items-center gap-2">
                  <span className="text-emerald-700">{stats.presentToday} Present</span>
                  <span>•</span>
                  <span className="text-rose-600">{stats.absentToday} Absent</span>
                </p>
              </div>
            </div>

            {/* Payroll Card */}
            <div className="saas-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Payroll
                </span>
                <IndianRupee className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <span className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight block">
                  {formatCurrency(stats.pendingSalary)}
                </span>
                <p className="text-xs font-semibold text-amber-700 mt-1">
                  Pending salary calculation
                </p>
              </div>
            </div>
          </div>

          {/* Today's Attendance Card (Interactive) */}
          <div
            onClick={() => router.push("/attendance")}
            className="saas-card-interactive p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-brand-600" />
                <h3 className="text-sm font-bold text-slate-900">Today's Attendance</h3>
              </div>
              <div className="flex items-center gap-1 text-xs font-semibold text-brand-600">
                <span>View Details</span>
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center pt-1">
              <div className="p-2.5 rounded-xl bg-emerald-50/80 border border-emerald-100">
                <span className="text-[10px] font-semibold text-slate-500 block">Present</span>
                <span className="text-base sm:text-lg font-black text-emerald-700 mt-0.5 block">
                  {stats.presentToday}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-rose-50/80 border border-rose-100">
                <span className="text-[10px] font-semibold text-slate-500 block">Absent</span>
                <span className="text-base sm:text-lg font-black text-rose-600 mt-0.5 block">
                  {stats.absentToday}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-100">
                <span className="text-[10px] font-semibold text-slate-500 block">Late</span>
                <span className="text-base sm:text-lg font-black text-amber-700 mt-0.5 block">
                  {stats.lateToday}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-brand-50/80 border border-brand-100">
                <span className="text-[10px] font-semibold text-slate-500 block">Rate</span>
                <span className="text-base sm:text-lg font-black text-brand-700 mt-0.5 block">
                  {attendanceRate}%
                </span>
              </div>
            </div>

            {/* Attendance Progress Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-xs font-medium text-slate-500">
                <span>Overall Turnout</span>
                <span className="font-bold text-slate-900">{attendanceRate}% Attendance Rate</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${attendanceRate}%` }}
                />
              </div>
            </div>
          </div>

          {/* Quick Actions (2-Column Grid on Mobile) */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
              Quick Actions
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Link
                href="/employees?action=add"
                className="saas-card-interactive p-4 flex flex-col items-start justify-between min-h-[90px]"
              >
                <div className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div className="mt-2">
                  <p className="text-xs font-bold text-slate-900">Add Employee</p>
                  <p className="text-[10px] text-slate-500 font-medium">Onboard new staff</p>
                </div>
              </Link>

              <Link
                href="/offices?action=add"
                className="saas-card-interactive p-4 flex flex-col items-start justify-between min-h-[90px]"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
                  <Building2 className="w-4 h-4" />
                </div>
                <div className="mt-2">
                  <p className="text-xs font-bold text-slate-900">Add Office</p>
                  <p className="text-[10px] text-slate-500 font-medium">Configure GPS location</p>
                </div>
              </Link>

              <Link
                href="/attendance"
                className="saas-card-interactive p-4 flex flex-col items-start justify-between min-h-[90px]"
              >
                <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
                  <CalendarCheck className="w-4 h-4" />
                </div>
                <div className="mt-2">
                  <p className="text-xs font-bold text-slate-900">Attendance</p>
                  <p className="text-[10px] text-slate-500 font-medium">Today's check-ins</p>
                </div>
              </Link>

              <Link
                href="/salary"
                className="saas-card-interactive p-4 flex flex-col items-start justify-between min-h-[90px]"
              >
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
                  <IndianRupee className="w-4 h-4" />
                </div>
                <div className="mt-2">
                  <p className="text-xs font-bold text-slate-900">Salary</p>
                  <p className="text-[10px] text-slate-500 font-medium">Payroll dispatches</p>
                </div>
              </Link>

              <Link
                href="/employees"
                className="saas-card-interactive p-4 flex flex-col items-start justify-between min-h-[90px]"
              >
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div className="mt-2">
                  <p className="text-xs font-bold text-slate-900">Generate Password</p>
                  <p className="text-[10px] text-slate-500 font-medium">Reset account keys</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
