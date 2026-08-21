"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { SkeletonList } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  CalendarCheck,
  Users,
  UserCheck,
  UserX,
  MapPin,
  Clock,
  Navigation,
  Search,
  CheckCircle2,
} from "lucide-react";

interface AttendanceRecord {
  id: string;
  date: string;
  timestamp: string;
  checkOutTimestamp?: string;
  status: string;
  dayType: "FULL_DAY" | "HALF_DAY";
  attendanceCredit: number;
  reason?: string;
  distanceFromOffice: number;
  latitude: number;
  longitude: number;
  accuracy: number;
  employee: {
    user: { name: string; email: string };
  };
  office: {
    name: string;
  };
}

export default function EmployerAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    absentToday: 0,
    lateToday: 0,
    attendancePercentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split("T")[0]);
  const [searchQuery, setSearchQuery] = useState("");

  async function fetchAttendance() {
    try {
      const url = `/api/attendance/history?date=${dateFilter}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setRecords(data.records || []);
        if (data.stats) {
          setStats({
            ...data.stats,
            lateToday: data.stats.lateToday || 0,
          });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAttendance();
  }, [dateFilter]);

  const filteredRecords = records.filter((rec) => {
    const name = rec.employee?.user?.name || rec.employee?.user?.email || "";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <AppShell role="ADMIN">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Attendance Records
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Live check-ins, timestamps, and distance logs
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20 shadow-subtle"
            />
          </div>
        </div>

        {/* Summary Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Present
            </span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700 mt-1 block">
              {stats.presentToday}
            </span>
          </div>

          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Absent
            </span>
            <span className="text-xl sm:text-2xl font-black text-rose-600 mt-1 block">
              {stats.absentToday}
            </span>
          </div>

          <div className="saas-card p-4 text-center">
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
              Late
            </span>
            <span className="text-xl sm:text-2xl font-black text-amber-600 mt-1 block">
              {stats.lateToday}
            </span>
          </div>
        </div>

        {/* Employee Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee attendance log..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 shadow-subtle"
          />
        </div>

        {/* Attendance List */}
        {loading ? (
          <SkeletonList count={5} />
        ) : filteredRecords.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title="No check-in logs"
            description={`No attendance records found for ${dateFilter}. Employees will appear here as soon as they check in.`}
          />
        ) : (
          <div className="space-y-2.5">
            {filteredRecords.map((rec) => {
              const name = rec.employee?.user?.name || rec.employee?.user?.email || "Employee";
              return (
                <div
                  key={rec.id}
                  className="saas-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold text-sm shrink-0">
                      {name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900 leading-tight">
                          {name}
                        </h4>
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{rec.office?.name || "Main Office"}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 text-xs border-t sm:border-t-0 border-slate-100 pt-2 sm:pt-0">
                    <div className="flex flex-col text-right">
                      <div className="flex items-center gap-1 text-slate-700 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          In: {new Date(rec.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          {rec.checkOutTimestamp && (
                            <> • Out: {new Date(rec.checkOutTimestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</>
                          )}
                        </span>
                      </div>
                      {rec.reason && (
                        <span className="text-[10px] text-slate-400 font-medium">
                          {rec.reason}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-slate-700 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-150 font-semibold">
                      <Navigation className="w-3.5 h-3.5 text-brand-600" />
                      <span>{Math.round(rec.distanceFromOffice)}m away</span>
                    </div>

                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-md border ${
                      rec.dayType === "HALF_DAY"
                        ? "bg-amber-50 text-amber-700 border-amber-200"
                        : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    }`}>
                      {rec.dayType === "HALF_DAY" ? "Half Day (0.5)" : "Full Day (1.0)"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
