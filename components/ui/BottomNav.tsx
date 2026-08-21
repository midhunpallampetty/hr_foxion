"use client";

import React, { useState } from "react";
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
  MoreHorizontal,
  X,
  Briefcase,
  Shield,
  User,
} from "lucide-react";

interface BottomNavProps {
  role: "ADMIN" | "EMPLOYEE";
  userName?: string;
}

export const BottomNav: React.FC<BottomNavProps> = ({ role, userName }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [showMoreMenu, setShowMoreMenu] = useState(false);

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
    { href: "/dashboard", label: "Home", icon: LayoutDashboard },
    { href: "/employees", label: "Employees", icon: Users },
    { href: "/attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/salary", label: "Salary", icon: IndianRupee },
  ];

  const employeeLinks = [
    { href: "/employee-dashboard", label: "Home", icon: UserCheck },
    { href: "/my-attendance", label: "Attendance", icon: CalendarCheck },
    { href: "/my-salary", label: "Salary", icon: IndianRupee },
  ];

  const mainLinks = role === "ADMIN" ? employerLinks : employeeLinks;

  // Format today's date for mobile top header
  const todayDateStr = new Date().toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });

  return (
    <>
      {/* Top Mobile Sticky Header (< md screens) */}
      <header className="md:hidden sticky top-0 z-40 w-full glass-header border-b border-slate-200/80 px-4 py-3 flex items-center justify-between shadow-subtle">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">
              Workforce<span className="text-brand-600">HR</span>
            </h1>
            <p className="text-[11px] font-medium text-slate-500">
              {todayDateStr} • {role === "ADMIN" ? "Employer" : userName || "Employee"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700">
            {userName ? userName.charAt(0).toUpperCase() : role === "ADMIN" ? "A" : "E"}
          </div>
          <button
            onClick={handleLogout}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Bottom Mobile Navigation Bar (< md screens) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 pb-safe shadow-float">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {mainLinks.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
                  isActive
                    ? "text-brand-600 font-bold"
                    : "text-slate-500 hover:text-slate-900 font-medium"
                }`}
              >
                <div
                  className={`p-1 rounded-lg ${
                    isActive ? "bg-brand-50" : ""
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? "stroke-[2.5px] text-brand-600" : "stroke-[1.75px]"
                    }`}
                  />
                </div>
                <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
              </Link>
            );
          })}

          {/* More Menu Trigger (Employer) or Profile (Employee) */}
          {role === "ADMIN" ? (
            <button
              onClick={() => setShowMoreMenu(true)}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition ${
                pathname === "/offices"
                  ? "text-brand-600 font-bold"
                  : "text-slate-500 hover:text-slate-900 font-medium"
              }`}
            >
              <div
                className={`p-1 rounded-lg ${
                  pathname === "/offices" ? "bg-brand-50" : ""
                }`}
              >
                <MoreHorizontal
                  className={`w-5 h-5 ${
                    pathname === "/offices"
                      ? "stroke-[2.5px] text-brand-600"
                      : "stroke-[1.75px]"
                  }`}
                />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">More</span>
            </button>
          ) : (
            <button
              onClick={() => setShowMoreMenu(true)}
              className="flex flex-col items-center justify-center py-1 px-3 rounded-xl text-slate-500 hover:text-slate-900 font-medium transition"
            >
              <div className="p-1 rounded-lg">
                <User className="w-5 h-5 stroke-[1.75px]" />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">Profile</span>
            </button>
          )}
        </div>
      </nav>

      {/* More Bottom Sheet Drawer */}
      {showMoreMenu && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex justify-end flex-col animate-in fade-in duration-150">
          <div
            className="fixed inset-0"
            onClick={() => setShowMoreMenu(false)}
          />
          <div className="relative z-10 bg-white rounded-t-2xl p-5 shadow-2xl space-y-4 animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 font-bold flex items-center justify-center text-xs">
                  {userName ? userName.charAt(0).toUpperCase() : role === "ADMIN" ? "A" : "E"}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {userName || (role === "ADMIN" ? "HR Administrator" : "Employee Profile")}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {role === "ADMIN" ? "Administrator Settings" : "Personal Workspace"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowMoreMenu(false)}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              {role === "ADMIN" && (
                <Link
                  href="/offices"
                  onClick={() => setShowMoreMenu(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 border border-slate-100"
                >
                  <Building2 className="w-4 h-4 text-brand-600" />
                  <span>Office Locations</span>
                </Link>
              )}

              <button
                onClick={() => {
                  setShowMoreMenu(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-100 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
