"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { LogOut, LoaderCircle } from "lucide-react";

import { authService } from "@/services/auth.service";

export function LogoutButton() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function logout() {
    setLoading(true);
    setError("");

    try {
      await authService.logout();

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Logout failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={logout}
        disabled={loading}
        className="flex items-center gap-2 rounded-lg
        border border-slate-300 bg-white px-4 py-2.5
        text-sm font-medium text-slate-700
        hover:bg-slate-100 disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle
            size={18}
            className="animate-spin"
          />
        ) : (
          <LogOut size={18} />
        )}

        Logout
      </button>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}