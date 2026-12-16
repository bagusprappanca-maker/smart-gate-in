"use client";

import { usePathname } from "next/navigation";
import { Menu, ShieldCheck } from "lucide-react";

import { navigationItems } from "@/config/navigation";
import { LogoutButton } from "@/features/auth/logout-button";

interface NavbarProps {
  onMenuClick: () => void;
}

export function Navbar({
  onMenuClick,
}: NavbarProps) {
  const pathname = usePathname();

  const currentPage = navigationItems.find(
    (item) =>
      pathname === item.href ||
      pathname.startsWith(`${item.href}/`),
  );

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 md:px-6">

      <div className="flex min-w-0 items-center gap-3">

        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <p className="text-xs text-slate-500">
            Operator Workspace
          </p>

          <h2 className="truncate font-semibold text-slate-900">
            {currentPage?.title || "Smart Gate-In"}
          </h2>
        </div>

      </div>

      <div className="flex items-center gap-4">

        <div className="hidden items-center gap-2 text-xs font-medium text-emerald-700 md:flex">
          <ShieldCheck size={17} />
          Authenticated
        </div>

        <LogoutButton />

      </div>

    </header>
  );
}