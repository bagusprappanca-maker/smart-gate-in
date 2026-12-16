import { Suspense } from "react";
import { Container, ShieldCheck } from "lucide-react";

import { requireUser } from "@/lib/server/auth";
import { LogoutButton } from "@/features/auth/logout-button";

async function DashboardContent() {
  const user = await requireUser();

  return (
    <main className="min-h-screen bg-slate-100 p-6 md:p-10">

      <div className="mx-auto max-w-6xl">

        <header className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <Container size={26} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Smart Gate-In
              </h1>

              <p className="text-sm text-slate-500">
                Operations Dashboard
              </p>
            </div>

          </div>

          <LogoutButton />

        </header>

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-8">

          <ShieldCheck
            size={40}
            className="mb-5 text-emerald-600"
          />

          <h2 className="text-3xl font-bold">
            Welcome, {user.name}
          </h2>

          <p className="mt-2 text-slate-500">
            You are securely authenticated.
          </p>

          <div className="mt-6 rounded-lg bg-slate-50 p-4">

            <p className="text-xs text-slate-500">
              Operator account
            </p>

            <p className="mt-1 font-medium">
              {user.email}
            </p>

          </div>

          <p className="mt-6 text-sm font-medium text-emerald-700">
            Laravel Sanctum authentication connected.
          </p>

        </section>

      </div>

    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-slate-500">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}