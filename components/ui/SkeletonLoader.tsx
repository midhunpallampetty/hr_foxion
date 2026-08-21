"use client";

import React from "react";

export const SkeletonCard: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="saas-card p-5 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-4 bg-slate-200 rounded w-1/3" />
        <div className="h-4 bg-slate-150 rounded w-1/6" />
      </div>
      <div className="h-8 bg-slate-200 rounded w-1/2" />
      <div className="space-y-2 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-3 bg-slate-150 rounded w-full" />
        ))}
      </div>
    </div>
  );
};

export const SkeletonList: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="saas-card p-4 flex items-center justify-between animate-pulse"
        >
          <div className="flex items-center gap-3 w-full">
            <div className="w-10 h-10 bg-slate-200 rounded-full shrink-0" />
            <div className="space-y-2 flex-1">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-3 bg-slate-150 rounded w-1/2" />
            </div>
          </div>
          <div className="h-6 bg-slate-200 rounded w-16 shrink-0" />
        </div>
      ))}
    </div>
  );
};
