"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { LocationPicker } from "@/components/map/LocationPicker";
import { Building2, Navigation, ShieldCheck, Check, Loader2 } from "lucide-react";

interface AddOfficeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddOfficeModal: React.FC<AddOfficeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number>(0);
  const [longitude, setLongitude] = useState<number>(0);
  const [radiusMeters, setRadiusMeters] = useState<number>(20);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSaveOffice = async () => {
    if (!name || !address) {
      setToast({ type: "error", message: "Office name and address are required." });
      return;
    }
    if (latitude === 0 && longitude === 0) {
      setToast({ type: "error", message: "Please detect or set office GPS coordinates." });
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      const res = await fetch("/api/offices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          address,
          latitude,
          longitude,
          radiusMeters,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (!res.ok) {
        setToast({ type: "error", message: data.error || "Failed to create office" });
        return;
      }

      setToast({ type: "success", message: "Office created successfully!" });
      setTimeout(() => {
        onSuccess();
        onClose();
        // Reset form
        setStep(1);
        setName("");
        setAddress("");
        setLatitude(0);
        setLongitude(0);
        setRadiusMeters(20);
      }, 800);
    } catch (e) {
      setLoading(false);
      setToast({ type: "error", message: "Network error creating office." });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Office Location"
      subtitle={`Step ${step} of 3 — ${
        step === 1 ? "Office Details" : step === 2 ? "GPS Location Setup" : "Attendance Radius"
      }`}
    >
      <div className="space-y-4">
        {/* Step indicator */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div
            className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition ${
              step === 1 ? "bg-brand-50 text-brand-700 border border-brand-200" : "bg-slate-50 text-slate-400"
            }`}
          >
            1. Details
          </div>
          <div
            className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition ${
              step === 2 ? "bg-brand-50 text-brand-700 border border-brand-200" : "bg-slate-50 text-slate-400"
            }`}
          >
            2. Location
          </div>
          <div
            className={`flex-1 text-center py-1.5 rounded-lg text-xs font-bold transition ${
              step === 3 ? "bg-brand-50 text-brand-700 border border-brand-200" : "bg-slate-50 text-slate-400"
            }`}
          >
            3. Radius
          </div>
        </div>

        {/* STEP 1: Office Details */}
        {step === 1 && (
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Office Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kochi Office"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Address / City <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Kakkanad, Kochi, Kerala"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
              />
            </div>

            <button
              onClick={() => {
                if (!name || !address) {
                  setToast({ type: "error", message: "Name and address are required." });
                  return;
                }
                setToast(null);
                setStep(2);
              }}
              className="w-full mt-2 py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition"
            >
              Continue to Location Setup →
            </button>
          </div>
        )}

        {/* STEP 2: Location Setup */}
        {step === 2 && (
          <div className="space-y-3">
            <LocationPicker
              latitude={latitude}
              longitude={longitude}
              radiusMeters={radiusMeters}
              onLocationChange={(lat, lng) => {
                setLatitude(lat);
                setLongitude(lng);
              }}
              onRadiusChange={(r) => setRadiusMeters(r)}
            />

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition"
              >
                ← Back
              </button>
              <button
                onClick={() => {
                  if (latitude === 0 && longitude === 0) {
                    setToast({ type: "error", message: "Please detect or set location first." });
                    return;
                  }
                  setToast(null);
                  setStep(3);
                }}
                className="flex-[2] py-3 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition"
              >
                Continue to Radius →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Radius & Confirm */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="saas-card p-4 space-y-3 bg-slate-50">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-semibold text-slate-500">Summary</span>
                <span className="text-xs font-bold text-slate-900">{name}</span>
              </div>
              <div className="space-y-1.5 text-xs text-slate-700">
                <p><strong>Address:</strong> {address}</p>
                <p><strong>Allowed Geo Radius:</strong> {radiusMeters} meters</p>
                <p className="text-[11px] text-slate-500 font-mono">
                  Coordinates: {latitude.toFixed(5)}, {longitude.toFixed(5)}
                </p>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm rounded-xl transition"
              >
                ← Back
              </button>
              <button
                onClick={handleSaveOffice}
                disabled={loading}
                className="flex-[2] py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving Office...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 stroke-[3px]" />
                    <span>Save Office</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}
      </div>
    </Modal>
  );
};
