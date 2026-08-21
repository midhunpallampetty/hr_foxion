"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarCheck,
  IndianRupee,
  LogOut,
  UserCheck,
  User,
  Shield,
  Briefcase,
} from "lucide-react";

interface SidebarProps {
  role: "ADMIN" | "EMPLOYEE";
  userName?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ role, userName }) => {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (e) {
      console.error(e);
    }
  };

  const employerLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/employees", label: "Employees", icon: Users },
    { href: "/attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/salary", label: "Payroll & Salary", icon: IndianRupee },
    { href: "/offices", label: "Offices", icon: Building2 },
  ];

  const employeeLinks = [
    { href: "/employee-dashboard", label: "Home Dashboard", icon: UserCheck },
    { href: "/my-attendance", label: "My Attendance", icon: CalendarCheck },
    { href: "/my-salary", label: "My Salary & Slip", icon: IndianRupee },
  ];

  const links = role === "ADMIN" ? employerLinks : employeeLinks;

  return (
    <aside className="hidden md:flex flex-col w-64 border-r border-slate-200 bg-white min-h-screen sticky top-0 h-screen z-30 shrink-0">
      {/* Brand Header */}
      <div className="h-16 px-6 border-b border-slate-150 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-black shadow-md shadow-brand-500/20">
          <Briefcase className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none">
            Workforce<span className="text-brand-600">HR</span>
          </h1>
          <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            {role === "ADMIN" ? "Employer Portal" : "Employee Portal"}
          </span>
        </div>
      </div>

      {/* User Card */}
      <div className="p-4 mx-3 my-3 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-700 font-bold text-xs">
          {userName ? userName.charAt(0).toUpperCase() : role === "ADMIN" ? "A" : "E"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-slate-900 truncate">
            {userName || (role === "ADMIN" ? "HR Administrator" : "Employee")}
          </p>
          <p className="text-[11px] text-slate-500 flex items-center gap-1">
            <Shield className="w-3 h-3 text-emerald-600 inline" />
            {role === "ADMIN" ? "Administrator" : "Team Member"}
          </p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
          Main Navigation
        </div>
        {links.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? "bg-brand-50 text-brand-700 font-semibold shadow-sm border border-brand-100"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  isActive ? "text-brand-600 stroke-[2.2px]" : "text-slate-400"
                }`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-3 border-t border-slate-150">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
