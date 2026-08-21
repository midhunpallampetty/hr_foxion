"use client";

import React, { useState, useEffect, Suspense } from "react";
import { AppShell } from "@/components/ui/AppShell";
import { AddOfficeModal } from "@/components/employer/AddOfficeModal";
import { EditOfficeModal } from "@/components/employer/EditOfficeModal";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { SkeletonList } from "@/components/ui/SkeletonLoader";
import { EmptyState } from "@/components/ui/EmptyState";
import { useSearchParams } from "next/navigation";
import {
  Building2,
  MapPin,
  Plus,
  Users,
  ShieldCheck,
  Edit3,
} from "lucide-react";

interface Office {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  _count?: { employees: number };
}

function OfficeManagementContent() {
  const searchParams = useSearchParams();
  const [offices, setOffices] = useState<Office[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(searchParams?.get("action") === "add");
  const [selectedOffice, setSelectedOffice] = useState<Office | null>(null);
  const [editingOffice, setEditingOffice] = useState<Office | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function fetchOffices() {
    try {
      const res = await fetch("/api/offices");
      const data = await res.json();
      if (res.ok) setOffices(data.offices || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOffices();
  }, []);

  return (
    <AppShell role="ADMIN">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Office Locations
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Manage work sites & geofenced GPS attendance radiuses
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-brand-600 hover:bg-brand-700 active:scale-[0.98] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5px]" />
            <span>Add Office</span>
          </button>
        </div>

        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}

        {/* Office Cards Grid */}
        {loading ? (
          <SkeletonList count={4} />
        ) : offices.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="Create your first office"
            description="Set an office location to enable GPS attendance verification for your employees."
            actionLabel="Add Office"
            onAction={() => setIsAddModalOpen(true)}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {offices.map((office) => (
              <div
                key={office.id}
                className="saas-card p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-brand-50 border border-brand-100 text-brand-700 flex items-center justify-center font-bold shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-slate-900">
                          {office.name}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{office.address}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-150 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">Radius</span>
                        <span className="font-bold text-slate-900">{office.radiusMeters}m</span>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-150 flex items-center gap-2">
                      <Users className="w-4 h-4 text-slate-600 shrink-0" />
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold">Assigned</span>
                        <span className="font-bold text-slate-900">
                          {office._count?.employees || 0} employees
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] font-mono text-slate-400">
                    GPS: {office.latitude.toFixed(4)}, {office.longitude.toFixed(4)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setEditingOffice(office)}
                      className="px-3 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold rounded-lg transition flex items-center gap-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => setSelectedOffice(office)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg transition"
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Office Wizard Modal */}
        <AddOfficeModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={fetchOffices}
        />

        {/* Edit Office Modal */}
        {editingOffice && (
          <EditOfficeModal
            isOpen={!!editingOffice}
            onClose={() => setEditingOffice(null)}
            office={editingOffice}
            onSuccess={() => {
              setToast({ type: "success", message: "Office location updated successfully!" });
              fetchOffices();
            }}
          />
        )}

        {/* View Office Details Modal */}
        {selectedOffice && (
          <Modal
            isOpen={!!selectedOffice}
            onClose={() => setSelectedOffice(null)}
            title="Office Location Details"
            subtitle={selectedOffice.name}
          >
            <div className="space-y-4">
              <div className="saas-card p-4 space-y-2 bg-slate-50">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-500">Address</p>
                  <button
                    onClick={() => {
                      const off = selectedOffice;
                      setSelectedOffice(null);
                      setEditingOffice(off);
                    }}
                    className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit Location</span>
                  </button>
                </div>
                <p className="text-sm font-bold text-slate-900">{selectedOffice.address}</p>
                <div className="pt-2 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-500 block">Radius Limit</span>
                    <strong className="text-brand-600">{selectedOffice.radiusMeters} meters</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Staff Count</span>
                    <strong className="text-slate-900">{selectedOffice._count?.employees || 0} staff</strong>
                  </div>
                </div>
              </div>

              <div className="relative w-full h-48 rounded-xl overflow-hidden border border-slate-200">
                <iframe
                  title="Office Map View"
                  width="100%"
                  height="100%"
                  frameBorder="0"
                  scrolling="no"
                  src={`https://maps.google.com/maps?q=${selectedOffice.latitude},${selectedOffice.longitude}&z=17&output=embed`}
                />
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}

export default function OfficeManagement() {
  return (
    <Suspense fallback={<SkeletonList count={4} />}>
      <OfficeManagementContent />
    </Suspense>
  );
}
