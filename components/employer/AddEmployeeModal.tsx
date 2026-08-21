"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { User, Briefcase, KeyRound, Check, RefreshCw, Loader2, Calendar, Phone, IndianRupee } from "lucide-react";

interface OfficeOption {
  id: string;
  name: string;
}

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  offices: OfficeOption[];
  onSuccess: () => void;
}

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isOpen,
  onClose,
  offices,
  onSuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [officeId, setOfficeId] = useState(offices[0]?.id || "");
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split("T")[0]);
  const [monthlySalary, setMonthlySalary] = useState("30000");
  const [pin, setPin] = useState("");

  // Keep officeId in sync when offices prop finishes loading asynchronously
  React.useEffect(() => {
    if (offices.length > 0 && (!officeId || !offices.some((o) => o.id === officeId))) {
      setOfficeId(offices[0].id);
    }
  }, [offices, officeId]);

  // Reset toast when modal opens or closes
  React.useEffect(() => {
    if (isOpen) {
      setToastMsg(null);
      if (offices.length > 0 && (!officeId || !offices.some((o) => o.id === officeId))) {
        setOfficeId(offices[0].id);
      }
    }
  }, [isOpen]);

  const handleGeneratePin = () => {
    // Generate 6-digit numeric password
    const generatedPin = Math.floor(100000 + Math.random() * 900000).toString();
    setPin(generatedPin);
  };

  const handleSaveEmployee = async () => {
    const activeOfficeId = officeId || offices[0]?.id || "";
    if (!name || !employeeId || !activeOfficeId || !pin) {
      setToastMsg({ type: "error", message: "Please fill out all required fields and generate a password." });
      return;
    }

    setLoading(true);
    setToastMsg(null);

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          employeeId,
          officeId: activeOfficeId,
          pin,
          customPin: pin,
          monthlySalary: parseFloat(monthlySalary) || 30000,
          joiningDate,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setToastMsg({ type: "error", message: data.error || "Failed to create employee" });
        return;
      }

      setToastMsg({ type: "success", message: "Employee added successfully!" });
      setTimeout(() => {
        onSuccess();
        onClose();
        // Reset form
        setStep(1);
        setName("");
        setPhone("");
        setEmployeeId("");
        setPin("");
      }, 800);
    } catch (e: any) {
      setLoading(false);
      setToastMsg({ type: "error", message: "Network error occurred while saving employee." });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Employee"
      subtitle={`Step ${step} of 3 — ${
        step === 1 ? "Employee Information" : step === 2 ? "Employment Details" : "Account Setup"
      }`}
    >
      <div className="space-y-4">
        {/* Step Indicator */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div
            className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition ${
              step === 1 ? "bg-brand-50 text-brand-700 border border-brand-200" : "bg-slate-50 text-slate-400"
            }`}
          >
            1. Information
          </div>
          <div
            className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition ${
              step === 2 ? "bg-brand-50 text-brand-700 border border-brand-200" : "bg-slate-50 text-slate-400"
            }`}
          >
            2. Employment
          </div>
          <div
            className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition ${
              step === 3 ? "bg-brand-50 text-brand-700 border border-brand-200" : "bg-slate-50 text-slate-400"
            }`}
          >
            3. Account
          </div>
        </div>

        {/* STEP 1: Employee Information */}
        {step === 1 && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Kumar"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Employee ID <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                placeholder="e.g. EMP001"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <button
              onClick={() => {
                if (!name || !employeeId) {
                  setToastMsg({ type: "error", message: "Name and Employee ID are required." });
                  return;
                }
                setToastMsg(null);
                setStep(2);
              }}
              className="w-full mt-2 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition"
            >
              Continue to Employment →
            </button>
          </div>
        )}

        {/* STEP 2: Employment Details */}
        {step === 2 && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Assigned Office <span className="text-rose-500">*</span>
              </label>
              <select
                value={officeId}
                onChange={(e) => setOfficeId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              >
                {offices.map((off) => (
                  <option key={off.id} value={off.id}>
                    {off.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Joining Date
              </label>
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Monthly Base Salary (₹)
              </label>
              <input
                type="number"
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(e.target.value)}
                placeholder="30000"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition"
              >
                ← Back
              </button>
              <button
                onClick={() => {
                  if (!pin) handleGeneratePin();
                  setStep(3);
                }}
                className="flex-[2] py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition"
              >
                Continue to Account →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Account & Password Generation */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3 text-center">
              <span className="text-xs font-semibold text-slate-500 block">
                Generated Employee Security Password
              </span>
              {pin ? (
                <div className="inline-block px-5 py-2.5 bg-white border border-brand-200 rounded-xl shadow-subtle">
                  <span className="text-2xl font-black font-mono tracking-widest text-brand-700">
                    {pin}
                  </span>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">No password generated yet</p>
              )}

              <button
                type="button"
                onClick={handleGeneratePin}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-lg border border-brand-100 transition mx-auto"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Generate Password</span>
              </button>
            </div>

            <p className="text-[11px] text-slate-500 text-center">
              Share this 6-digit numeric password with {name || "the employee"} for login access.
            </p>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition"
              >
                ← Back
              </button>
              <button
                onClick={handleSaveEmployee}
                disabled={loading}
                className="flex-[2] py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Employee...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 stroke-[3px]" />
                    <span>Save Employee</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Toast Feedback */}
        {toastMsg && (
          <Toast
            type={toastMsg.type}
            message={toastMsg.message}
            onClose={() => setToastMsg(null)}
          />
        )}
      </div>
    </Modal>
  );
};
