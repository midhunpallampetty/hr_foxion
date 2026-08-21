"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Toast } from "@/components/ui/Toast";
import {
  Users,
  Building2,
  Lock,
  Mail,
  Key,
  UserCheck,
  ArrowRight,
  Loader2,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"EMPLOYEE" | "EMPLOYER">("EMPLOYEE");

  // Employer Form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Employee Form
  const [employeeId, setEmployeeId] = useState("");
  const [numericPin, setNumericPin] = useState("");

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const fillDemoEmployer = () => {
    setTab("EMPLOYER");
    setEmail("admin@company.com");
    setPassword("admin123");
  };

  const fillDemoEmployee = () => {
    setTab("EMPLOYEE");
    setEmployeeId("EMP001");
    setNumericPin("123456");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setToast(null);

    try {
      const payload =
        tab === "EMPLOYER"
          ? { loginType: "EMPLOYER", email, password }
          : { loginType: "EMPLOYEE", employeeId, numericPin };

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setToast({ type: "error", text: data.error || "Authentication failed" });
        return;
      }

      setToast({ type: "success", text: "Login successful! Redirecting..." });
      router.push(data.redirect || (tab === "EMPLOYER" ? "/dashboard" : "/employee-dashboard"));
      router.refresh();
    } catch (err: any) {
      setLoading(false);
      setToast({ type: "error", text: "Network error during login" });
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden font-sans">
      {/* Ambient background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-brand-600/20 border border-brand-500/30 text-brand-400 rounded-2xl shadow-lg mb-1">
            <Building2 className="w-6 h-6 stroke-[2.5px]" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            WorkforceHR
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium">
            Mobile Attendance & Salary Management SaaS
          </p>
        </div>

        {/* Role Tab Switcher */}
        <div className="p-1 bg-slate-800/90 rounded-2xl border border-slate-700/80 flex items-center shadow-inner">
          <button
            type="button"
            onClick={() => {
              setTab("EMPLOYEE");
              setToast(null);
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
              tab === "EMPLOYEE"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Employee Sign In</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("EMPLOYER");
              setToast(null);
            }}
            className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition ${
              tab === "EMPLOYER"
                ? "bg-brand-600 text-white shadow-sm"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Employer Admin</span>
          </button>
        </div>

        {toast && (
          <Toast
            type={toast.type}
            message={toast.text}
            onClose={() => setToast(null)}
          />
        )}

        {/* Card Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-800/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-700/80 shadow-2xl space-y-4"
        >
          {tab === "EMPLOYEE" ? (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Employee ID
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. EMP001"
                    value={employeeId}
                    onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white text-sm font-mono tracking-wider focus:outline-none focus:border-brand-500 placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  6-Digit Security PIN
                </label>
                <div className="relative">
                  <Key className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    maxLength={6}
                    placeholder="••••••"
                    value={numericPin}
                    onChange={(e) => setNumericPin(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white text-sm font-mono tracking-widest focus:outline-none focus:border-brand-500 placeholder:text-slate-600"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Employer Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    placeholder="admin@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-brand-500 placeholder:text-slate-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Account Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-brand-500 placeholder:text-slate-600"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-brand-600 hover:bg-brand-500 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to WorkforceHR</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5px]" />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Credentials Assistant */}
        <div className="p-4 bg-slate-800/50 backdrop-blur-md rounded-2xl border border-slate-700/50 text-xs space-y-2.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block text-center">
            Instant Demo Shortcuts
          </span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={fillDemoEmployee}
              className="px-3 py-2 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold text-[11px] border border-slate-600/50 flex items-center justify-center gap-1.5 transition"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Demo Employee</span>
            </button>

            <button
              type="button"
              onClick={fillDemoEmployer}
              className="px-3 py-2 bg-slate-700/60 hover:bg-slate-700 text-slate-200 rounded-xl font-semibold text-[11px] border border-slate-600/50 flex items-center justify-center gap-1.5 transition"
            >
              <Building2 className="w-3.5 h-3.5 text-brand-400" />
              <span>Demo Employer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
