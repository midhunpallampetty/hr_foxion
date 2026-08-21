"use client";

import React, { useState, useEffect } from "react";
import { Navigation, MapPin, CheckCircle, AlertCircle, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface LocationPickerProps {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  onLocationChange: (lat: number, lng: number, accuracy?: number) => void;
  onRadiusChange?: (radius: number) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  latitude,
  longitude,
  radiusMeters,
  onLocationChange,
  onRadiusChange,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [showCoordinates, setShowCoordinates] = useState(false);

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng, accuracy: acc } = pos.coords;
        const roundedAcc = Math.round(acc);
        setAccuracy(roundedAcc);
        onLocationChange(lat, lng, roundedAcc);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        if (err.code === err.PERMISSION_DENIED) {
          setError("Location permission denied. Please grant location permissions in your browser settings.");
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setError("Location unavailable. Please ensure GPS/location services are enabled.");
        } else {
          setError("Timeout retrieving location. Please try again.");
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
    <div className="space-y-4">
      {/* GPS Action Button */}
      <button
        type="button"
        onClick={handleGetCurrentLocation}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-brand-600 hover:bg-brand-700 active:scale-[0.99] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin text-white" />
            <span>Detecting Location...</span>
          </>
        ) : (
          <>
            <Navigation className="w-4 h-4 stroke-[2.5px]" />
            <span>Use My Current Location</span>
          </>
        )}
      </button>

      {/* Accuracy Badge & Status */}
      {accuracy !== null && (
        <div
          className={`p-3 rounded-xl border text-xs flex items-center justify-between font-medium ${
            accuracy <= 25
              ? "bg-emerald-50 text-emerald-950 border-emerald-200"
              : "bg-amber-50 text-amber-950 border-amber-200"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>● Location detected</span>
          </div>
          <span className="font-bold">Accuracy: {accuracy}m</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Map Preview */}
      <div className="relative w-full h-44 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 flex flex-col items-center justify-center text-center">
        {latitude !== 0 && longitude !== 0 ? (
          <iframe
            title="Office Location Map Preview"
            width="100%"
            height="100%"
            frameBorder="0"
            scrolling="no"
            src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=17&output=embed`}
            className="w-full h-full rounded-lg"
          />
        ) : (
          <div className="space-y-1.5 p-4">
            <MapPin className="w-8 h-8 text-brand-600 mx-auto" />
            <p className="text-xs text-slate-500 font-medium">
              Tap "Use My Current Location" above to set GPS center point
            </p>
          </div>
        )}
      </div>

      {/* Radius Configuration */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          Attendance Radius (Default: 20 meters)
        </label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="5"
            max="500"
            value={radiusMeters}
            onChange={(e) => onRadiusChange && onRadiusChange(Number(e.target.value))}
            className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
          <span className="text-xs font-bold text-slate-500 shrink-0">meters</span>
        </div>
      </div>

      {/* Optional Coordinates Details Toggle */}
      <div className="border-t border-slate-100 pt-2">
        <button
          type="button"
          onClick={() => setShowCoordinates(!showCoordinates)}
          className="text-[11px] font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1"
        >
          <span>{showCoordinates ? "Hide" : "Show"} raw GPS coordinates</span>
          {showCoordinates ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        {showCoordinates && (
          <div className="grid grid-cols-2 gap-2 text-xs pt-2">
            <div>
              <label className="text-[11px] text-slate-500 font-medium">Latitude</label>
              <input
                type="number"
                step="any"
                value={latitude}
                onChange={(e) =>
                  onLocationChange(parseFloat(e.target.value) || 0, longitude, accuracy || undefined)
                }
                className="w-full mt-0.5 px-2.5 py-1.5 bg-slate-50 border rounded-lg text-slate-700 font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-500 font-medium">Longitude</label>
              <input
                type="number"
                step="any"
                value={longitude}
                onChange={(e) =>
                  onLocationChange(latitude, parseFloat(e.target.value) || 0, accuracy || undefined)
                }
                className="w-full mt-0.5 px-2.5 py-1.5 bg-slate-50 border rounded-lg text-slate-700 font-mono"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
