import { Suspense, type ReactNode } from "react";

import { requireUser } from "@/lib/server/auth";
import { AppShell } from "@/components/layout/app-shell";
import { AppProvider } from "@/providers/app-provider";
import { LoadingState } from "@/components/shared/loading-state";

async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireUser();

  return (
    <AppProvider>
      <AppShell user={user}>
        {children}
      </AppShell>
    </AppProvider>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6">

          <div className="w-full max-w-sm">
            <LoadingState message="Verifying session..." />
          </div>

        </div>
      }
    >
      <ProtectedLayout>
        {children}
      </ProtectedLayout>
    </Suspense>
  );
}