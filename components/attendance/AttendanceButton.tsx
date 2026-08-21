"use client";

import React, { useState } from "react";
import {
  Navigation,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  MapPin,
  Compass,
  Check,
} from "lucide-react";
import { Toast } from "@/components/ui/Toast";

interface AttendanceButtonProps {
  officeName: string;
  allowedRadius?: number;
  onSuccess?: () => void;
  isAlreadyMarked?: boolean;
  todayRecord?: any;
}

export const AttendanceButton: React.FC<AttendanceButtonProps> = ({
  officeName,
  allowedRadius = 20,
  onSuccess,
  isAlreadyMarked = false,
  todayRecord,
}) => {
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>("Checking your location...");
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error" | "warning";
    text: string;
    details?: string;
    distance?: number;
    time?: string;
  } | null>(null);

  const [locationDetails, setLocationDetails] = useState<{
    distance?: number;
    accuracy?: number;
  } | null>(
    todayRecord
      ? {
          distance: Math.round(todayRecord.distanceFromOffice || 8),
          accuracy: Math.round(todayRecord.locationAccuracy || 6),
        }
      : null
  );

  const handleMarkAttendance = () => {
    if (!navigator.geolocation) {
      setStatusMsg({
        type: "error",
        text: "Location permission is required to mark attendance.",
        details: "Geolocation is not supported by your browser or device.",
      });
      return;
    }

    setLoading(true);
    setLoadingStep("Checking your location...");
    setStatusMsg(null);

    // Step animation feel
    const stepTimer = setTimeout(() => {
      setLoadingStep("Verifying office location...");
    }, 800);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        clearTimeout(stepTimer);
        const { latitude, longitude, accuracy } = position.coords;

        if (accuracy > 50) {
          setLoading(false);
          setStatusMsg({
            type: "warning",
            text: "Your location accuracy is low.",
            details: `Accuracy is ${Math.round(accuracy)}m. Please enable precise GPS location and try again.`,
          });
          return;
        }

        try {
          const res = await fetch("/api/attendance/mark", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ latitude, longitude, accuracy }),
          });

          const data = await res.json();
          setLoading(false);

          if (!res.ok) {
            const dist = data.distanceFromOffice ? Math.round(data.distanceFromOffice) : undefined;
            setLocationDetails({
              distance: dist,
              accuracy: Math.round(accuracy),
            });
            setStatusMsg({
              type: "error",
              text: data.error || "Outside attendance area",
              details: dist
                ? `You are ${dist}m from the office. You must be within ${allowedRadius}m to mark attendance.`
                : data.details || `Ensure you are within ${allowedRadius}m of the office.`,
              distance: dist,
            });
            return;
          }

          const dist = Math.round(data.attendance.distanceFromOffice);
          const formattedTime = new Date(data.attendance.time).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });

          setLocationDetails({
            distance: dist,
            accuracy: Math.round(accuracy),
          });

          setStatusMsg({
            type: "success",
            text: "Attendance marked successfully!",
            details: `Check-in time: ${formattedTime} • Distance: ${dist}m`,
            time: formattedTime,
          });

          if (onSuccess) onSuccess();
        } catch (err: any) {
          setLoading(false);
          setStatusMsg({
            type: "error",
            text: "Unable to connect to server",
            details: "Please check your network connection and try again.",
          });
        }
      },
      (err) => {
        clearTimeout(stepTimer);
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setStatusMsg({
            type: "error",
            text: "Location permission denied",
            details: "Please allow location access in your browser settings to verify office proximity.",
          });
        } else {
          setStatusMsg({
            type: "error",
            text: "Location signal error",
            details: "Unable to get accurate GPS signal. Please move outdoors or near a window.",
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 0,
      }
    );
  };

  return (
    <div className="w-full space-y-4">
      {/* Attendance Primary Action Card */}
      {isAlreadyMarked ? (
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200/90 text-emerald-950 space-y-3 shadow-subtle">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-sm">
                <Check className="w-5 h-5 stroke-[3px]" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-base">You're marked present</h4>
                <p className="text-xs text-emerald-800 font-semibold">
                  {todayRecord?.time
                    ? new Date(todayRecord.time).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "Today"}
                  {" • "}
                  {todayRecord?.distanceFromOffice
                    ? `${Math.round(todayRecord.distanceFromOffice)}m from office`
                    : "Verified"}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 rounded-full border border-emerald-300">
              Present Today
            </span>
          </div>
        </div>
      ) : (
        <button
          onClick={handleMarkAttendance}
          disabled={loading}
          className="pulse-primary w-full py-5 px-6 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-bold text-base sm:text-lg rounded-2xl shadow-card flex flex-col items-center justify-center gap-1.5 transition-all disabled:opacity-75 disabled:animate-none"
        >
          {loading ? (
            <div className="flex items-center gap-2.5">
              <Loader2 className="w-6 h-6 animate-spin text-white" />
              <span className="text-sm sm:text-base font-semibold">{loadingStep}</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Check className="w-6 h-6 stroke-[3px]" />
              <span>Mark Attendance</span>
            </div>
          )}
        </button>
      )}

      {/* Location Status Verification Component */}
      <div className="saas-card p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-600" />
            <span className="text-xs font-bold text-slate-900">Office Location</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span>{officeName}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-150">
            <span className="text-[11px] font-medium text-slate-500 block">Distance from office</span>
            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
              {locationDetails?.distance !== undefined ? `${locationDetails.distance} m` : "Detecting..."}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-150">
            <span className="text-[11px] font-medium text-slate-500 block">Attendance area</span>
            <span className="font-bold text-slate-900 text-sm mt-0.5 block">
              Within {allowedRadius} m
            </span>
          </div>
        </div>

        {locationDetails?.accuracy !== undefined && (
          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <div className="flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-slate-400" />
              <span>GPS Signal Accuracy: <strong>{locationDetails.accuracy}m</strong></span>
            </div>
            <span className="text-emerald-700 font-semibold">● Location detected</span>
          </div>
        )}
      </div>

      {/* Toast Feedback */}
      {statusMsg && (
        <Toast
          type={statusMsg.type}
          message={statusMsg.text}
          details={statusMsg.details}
          onClose={() => setStatusMsg(null)}
        />
      )}
    </div>
  );
};
