"use client";

import React from "react";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";

interface AppShellProps {
  role: "ADMIN" | "EMPLOYEE";
  userName?: string;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  role,
  userName,
  children,
}) => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row antialiased">
      {/* Desktop Sidebar */}
      <Sidebar role={role} userName={userName} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-8">
        {/* Mobile Navigation Header & Bottom Bar */}
        <BottomNav role={role} userName={userName} />

        {/* Content Wrapper with constrained max width */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 md:py-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
