"use client";

import { useState, type ReactNode } from "react";

import type { User } from "@/types/auth";

import { Sidebar } from "./sidebar";
import { Navbar } from "./navbar";

interface AppShellProps {
  user: User;
  children: ReactNode;
}

export function AppShell({
  user,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  return (
    <div className="min-h-screen bg-slate-100">

      <Sidebar
        user={user}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-64">

        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="mx-auto max-w-screen-2xl p-4 md:p-6">
          {children}
        </main>

      </div>

    </div>
  );
}