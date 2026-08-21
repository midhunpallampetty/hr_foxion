"use client";

import React, { useState, useEffect, Suspense } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { AddEmployeeModal } from "@/components/employer/AddEmployeeModal";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { SkeletonList } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatCurrency } from "@/lib/salary";
import { useSearchParams } from "next/navigation";
import {
  Users,
  Plus,
  Search,
  Building2,
  ChevronRight,
  UserCheck,
  UserX,
  Key,
  Calendar,
  IndianRupee,
} from "lucide-react";

interface Office {
  id: string;
  name: string;
}

interface Employee {
  id: string;
  userId: string;
  name: string;
  email: string;
  employeeId: string;
  phone: string;
  officeId: string;
  officeName: string;
  monthlySalary: number;
  joiningDate: string;
  status: "ACTIVE" | "INACTIVE";
  presentToday: boolean;
  latestCheckIn: string | null;
}

function EmployeeManagementContent() {
  const searchParams = useSearchParams();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOfficeFilter, setSelectedOfficeFilter] = useState("ALL");

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(searchParams?.get("action") === "add");
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [resetPinResult, setResetPinResult] = useState<{ empId: string; pin: string } | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function loadData() {
    try {
      const [empRes, offRes] = await Promise.all([
        fetch("/api/employees"),
        fetch("/api/offices"),
      ]);
      const empData = await empRes.json();
      const offData = await offRes.json();

      if (empRes.ok) setEmployees(empData.employees || []);
      if (offRes.ok) setOffices(offData.offices || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch =
      emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.employeeId.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesOffice =
      selectedOfficeFilter === "ALL" || emp.officeId === selectedOfficeFilter;
    return matchesSearch && matchesOffice;
  });

  const handleToggleStatus = async (empDbId: string, currentStatus: "ACTIVE" | "INACTIVE") => {
    const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const res = await fetch("/api/employees", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: empDbId, status: newStatus }),
      });
      if (res.ok) {
        setToast({ type: "success", message: `Employee marked as ${newStatus}` });
        if (selectedEmployee && selectedEmployee.id === empDbId) {
          setSelectedEmployee({ ...selectedEmployee, status: newStatus });
        }
        loadData();
      }
    } catch (e) {
      setToast({ type: "error", message: "Failed to update status" });
    }
  };

  const handleResetPin = async (empDbId: string, empCode: string) => {
    try {
      const res = await fetch("/api/employees/generate-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeDbId: empDbId }),
      });
      const data = await res.json();
      if (res.ok) {
        setResetPinResult({ empId: empCode, pin: data.newPin });
      }
    } catch (e) {
      setToast({ type: "error", message: "Failed to reset PIN" });
    }
  };

  return (
    <AppShell role="ADMIN">
      <div className="space-y-5">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Employee Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Manage staff profiles, office assignments, and credentials
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            <span>Add Employee</span>
          </button>
        </div>

        {/* Search Bar & Filter Toolbar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name or employee ID..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 shadow-subtle"
            />
          </div>

          <select
            value={selectedOfficeFilter}
            onChange={(e) => setSelectedOfficeFilter(e.target.value)}
            className="w-full sm:w-48 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20 shadow-subtle"
          >
            <option value="ALL">All Offices</option>
            {offices.map((off) => (
              <option key={off.id} value={off.id}>
                {off.name}
              </option>
            ))}
          </select>
        </div>

        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}

        {/* Employee Cards List */}
        {loading ? (
          <SkeletonList count={6} />
        ) : filteredEmployees.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No employees found"
            description="No employee records match your search or filter parameters. Add a new employee to get started."
            actionLabel="Add Employee"
            onAction={() => setIsAddModalOpen(true)}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-2">
            {filteredEmployees.map((emp) => (
              <div
                key={emp.id}
                onClick={() => setSelectedEmployee(emp)}
                className="saas-card-interactive p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-700 font-bold text-sm shrink-0">
                    {emp.name.charAt(0)}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {emp.name}
                      </h3>
                      <span className="text-[10px] font-bold font-mono px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md shrink-0">
                        {emp.employeeId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium truncate flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{emp.officeName}</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700">
                        {formatCurrency(emp.monthlySalary)}/mo
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      emp.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    }`}
                  >
                    ● {emp.status === "ACTIVE" ? "Active" : "Inactive"}
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Employee Wizard Modal */}
        <AddEmployeeModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          offices={offices}
          onSuccess={loadData}
        />

        {/* Employee Detailed View Modal */}
        {selectedEmployee && (
          <Modal
            isOpen={!!selectedEmployee}
            onClose={() => setSelectedEmployee(null)}
            title="Employee Details"
            subtitle={`${selectedEmployee.name} • ${selectedEmployee.employeeId}`}
          >
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-black text-lg shadow-sm">
                  {selectedEmployee.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      {selectedEmployee.name}
                    </h3>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                        selectedEmployee.status === "ACTIVE"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-rose-50 text-rose-700 border-rose-200"
                      }`}
                    >
                      {selectedEmployee.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    ID: {selectedEmployee.employeeId}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Employment Info
                </h4>
                <div className="saas-card p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Office Location</span>
                    <span className="font-bold text-slate-900">
                      {selectedEmployee.officeName}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Joining Date</span>
                    <span className="font-bold text-slate-900">
                      {selectedEmployee.joiningDate || "01 Jan 2026"}
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Monthly Base Salary</span>
                    <span className="font-bold text-slate-900">
                      {formatCurrency(selectedEmployee.monthlySalary)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <button
                  onClick={() =>
                    handleResetPin(selectedEmployee.id, selectedEmployee.employeeId)
                  }
                  className="w-full py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold text-xs rounded-xl border border-amber-200 flex items-center justify-center gap-2 transition"
                >
                  <Key className="w-4 h-4 text-amber-700" />
                  <span>Reset Password</span>
                </button>

                <div className="pt-2">
                  <button
                    onClick={() =>
                      handleToggleStatus(selectedEmployee.id, selectedEmployee.status)
                    }
                    className={`w-full py-2.5 font-semibold text-xs rounded-xl border transition flex items-center justify-center gap-2 ${
                      selectedEmployee.status === "ACTIVE"
                        ? "bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-200"
                        : "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
                    }`}
                  >
                    {selectedEmployee.status === "ACTIVE" ? (
                      <>
                        <UserX className="w-4 h-4" />
                        <span>Deactivate Employee</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-4 h-4" />
                        <span>Activate Employee</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </Modal>
        )}

        {resetPinResult && (
          <Modal
            isOpen={!!resetPinResult}
            onClose={() => setResetPinResult(null)}
            title="Password Reset Successful"
          >
            <div className="text-center space-y-4 py-2">
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2">
                <span className="text-xs text-slate-400 uppercase font-semibold">
                  New Password for {resetPinResult.empId}
                </span>
                <p className="text-3xl font-mono font-black tracking-widest text-brand-400">
                  {resetPinResult.pin}
                </p>
              </div>
              <p className="text-xs text-slate-500">
                Share this new 6-digit numeric password with the employee.
              </p>
            </div>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}

export default function EmployeeManagement() {
  return (
    <Suspense fallback={<SkeletonList count={6} />}>
      <EmployeeManagementContent />
    </Suspense>
  );
}
