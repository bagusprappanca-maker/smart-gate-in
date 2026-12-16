import {
  Container,
  Database,
  ScanLine,
  ShieldCheck,
  Layers,
  Camera,
} from "lucide-react";

const modules = [
  {
    name: "Ticket Management",
    description: "Container and vehicle registration",
    icon: Container,
  },
  {
    name: "Gate Scanner",
    description: "Concurrency-safe ticket validation",
    icon: ScanLine,
  },
  {
    name: "Integration Services",
    description: "Asynchronous Redis queue processing",
    icon: Layers,
  },
  {
    name: "CCTV Monitoring",
    description: "Vehicle capture documentation",
    icon: Camera,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-16 text-white">

      <div className="mx-auto max-w-5xl">

        <header className="flex items-center gap-4">

          <div className="rounded-2xl bg-blue-600 p-4">
            <Container size={32} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Smart Gate-In
            </h1>

            <p className="text-sm text-slate-400">
              Temporary Storage Facility
            </p>
          </div>

        </header>

        <section className="mt-16">

          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-xs text-blue-300">

            <span className="h-2 w-2 rounded-full bg-blue-400" />

            Development Environment

          </div>

          <h2 className="mt-6 max-w-3xl text-4xl font-bold tracking-tight md:text-6xl">
            Smarter Gate Operations.
          </h2>

          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
            A unified platform for container entry,
            ticket validation, integration monitoring,
            and vehicle documentation.
          </p>

        </section>

        <section className="mt-12 grid gap-5 md:grid-cols-2">

          {modules.map((module) => {

            const Icon = module.icon;

            return (
              <article
                key={module.name}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
              >

                <Icon
                  className="mb-4 text-blue-400"
                  size={28}
                />

                <h3 className="text-lg font-semibold">
                  {module.name}
                </h3>

                <p className="mt-2 text-sm text-slate-400">
                  {module.description}
                </p>

              </article>
            );
          })}

        </section>

        <footer className="mt-12 flex flex-wrap gap-6 border-t border-slate-800 pt-6 text-sm text-slate-400">

          <div className="flex items-center gap-2">
            <ShieldCheck size={16} />
            Laravel Sanctum
          </div>

          <div className="flex items-center gap-2">
            <Database size={16} />
            PostgreSQL
          </div>

          <div className="flex items-center gap-2">
            <Layers size={16} />
            Redis Queue
          </div>

        </footer>

      </div>

    </main>
  );
}