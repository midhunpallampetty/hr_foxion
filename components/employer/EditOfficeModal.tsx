"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { LocationPicker } from "@/components/map/LocationPicker";
import { Building2, MapPin, ShieldCheck, Loader2, Save } from "lucide-react";

interface Office {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
}

interface EditOfficeModalProps {
  isOpen: boolean;
  onClose: () => void;
  office: Office | null;
  onSuccess: () => void;
}

export const EditOfficeModal: React.FC<EditOfficeModalProps> = ({
  isOpen,
  onClose,
  office,
  onSuccess,
}) => {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState<number>(12.9716);
  const [longitude, setLongitude] = useState<number>(77.5946);
  const [radiusMeters, setRadiusMeters] = useState<number>(20);

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    if (office) {
      setName(office.name || "");
      setAddress(office.address || "");
      setLatitude(office.latitude || 12.9716);
      setLongitude(office.longitude || 77.5946);
      setRadiusMeters(office.radiusMeters || 20);
    }
  }, [office]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!office) return;

    if (!name.trim() || !address.trim()) {
      setToast({ type: "error", message: "Office name and address are required." });
      return;
    }

    setLoading(true);
    setToast(null);

    try {
      const res = await fetch("/api/offices", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          officeId: office.id,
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
        setToast({ type: "error", message: data.error || "Failed to update office" });
        return;
      }

      setToast({ type: "success", message: "Office location updated successfully!" });
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 700);
    } catch (e) {
      setLoading(false);
      setToast({ type: "error", message: "Network error updating office location." });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Office Location"
      subtitle={office?.name}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Office Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Office Name <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Headquarters / Tech Park"
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        </div>

        {/* Address */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Full Street Address <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <textarea
              rows={2}
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Full building address, street, city..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        </div>

        {/* Location Picker */}
        <div className="space-y-1">
          <label className="block text-xs font-semibold text-slate-700">
            GPS Coordinates & Location Map
          </label>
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
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Saving Changes...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Update Office Location</span>
            </>
          )}
        </button>

        {toast && (
          <Toast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast(null)}
          />
        )}
      </form>
    </Modal>
  );
};
