import type { Metadata } from "next";

import {
  Container,
  ShieldCheck,
  ScanLine,
  Camera,
  LockKeyhole,
} from "lucide-react";

import { LoginForm } from "@/features/auth/login-form";

export const metadata: Metadata = {
  title: "Operator Login",
};

const features = [
  {
    icon: ShieldCheck,
    title: "Secure authentication",
    description: "Protected operator access",
  },
  {
    icon: ScanLine,
    title: "QR ticket validation",
    description: "Concurrency-safe gate scanning",
  },
  {
    icon: Camera,
    title: "Vehicle monitoring",
    description: "Integrated capture documentation",
  },
];

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">

      <section
        className="relative hidden overflow-hidden
        bg-slate-950 p-12 text-white lg:flex lg:flex-col"
      >
        <div
          className="absolute -right-32 -top-32
          h-96 w-96 rounded-full bg-blue-600/20
          blur-3xl"
        />

        <header className="relative flex items-center gap-3">

          <div className="rounded-xl bg-blue-600 p-3">
            <Container size={28} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              Smart Gate-In
            </h1>

            <p className="text-xs text-slate-400">
              Temporary Storage Facility
            </p>
          </div>

        </header>

        <div className="relative my-auto max-w-lg py-16">

          <p className="mb-4 text-sm font-medium text-blue-400">
            GATE OPERATIONS PLATFORM
          </p>

          <h2 className="text-5xl font-bold leading-tight">
            Smarter gate operations.
          </h2>

          <p className="mt-5 leading-relaxed text-slate-400">
            A unified platform for secure container entry,
            ticket validation, integration monitoring,
            and vehicle documentation.
          </p>

          <div className="mt-10 space-y-6">

            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >
                  <div className="rounded-xl bg-blue-500/10 p-3">
                    <Icon
                      size={22}
                      className="text-blue-400"
                    />
                  </div>

                  <div>
                    <p className="font-medium">
                      {feature.title}
                    </p>

                    <p className="text-sm text-slate-400">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}

          </div>

        </div>

        <footer className="relative text-xs text-slate-500">
          Smart Gate-In System | Operator Portal
        </footer>

      </section>

      <section className="flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-md">

          <div className="mb-8 flex items-center gap-3 lg:hidden">

            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <Container size={24} />
            </div>

            <span className="text-xl font-bold">
              Smart Gate-In
            </span>

          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Sign in to your operator account.
          </p>

          <LoginForm />

          <div
            className="mt-8 flex items-center justify-center
            gap-2 text-xs text-slate-500"
          >
            <LockKeyhole size={14} />

            Secure operator access
          </div>

        </div>

      </section>

    </main>
  );
}