"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Container,
  X,
  CircleUserRound,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { navigationItems } from "@/config/navigation";

import type { User } from "@/types/auth";

interface SidebarProps {
  user: User;
  open: boolean;
  onClose: () => void;
}

export function Sidebar({
  user,
  open,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64",
          "flex-col bg-slate-950 text-white",
          "transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
        )}
      >

        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-5">

          <Link
            href="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="rounded-xl bg-blue-600 p-2.5">
              <Container size={25} />
            </div>

            <div>
              <p className="font-bold">
                Smart Gate-In
              </p>

              <p className="text-xs text-slate-400">
                Operator Portal
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>

        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-6">

          <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-slate-500">
            WORKSPACE
          </p>

          <div className="space-y-1">

            {navigationItems.map((item) => {
              const Icon = item.icon;

              const active =
                pathname === item.href ||
                pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg",
                    "px-3 py-3 text-sm font-medium",
                    "transition-colors",
                    active
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800",
                  )}
                >
                  <Icon size={19} />

                  {item.title}
                </Link>
              );
            })}

          </div>

        </nav>

        <div className="border-t border-slate-800 p-4">

          <div className="flex items-center gap-3">

            <div className="rounded-full bg-slate-800 p-2">
              <CircleUserRound size={23} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {user.name}
              </p>

              <p className="truncate text-xs text-slate-400">
                {user.email}
              </p>
            </div>

          </div>

          <p className="mt-5 text-xs text-slate-500">
            Smart Gate-In · v1.0
          </p>

        </div>

      </aside>
    </>
  );
}