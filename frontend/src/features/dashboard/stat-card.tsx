import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";

import { cn, formatNumber } from "@/lib/utils";

type StatColor = "blue" | "green" | "amber";

interface StatCardProps {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  color: StatColor;
}

const colorStyles: Record<StatColor, string> = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
};

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}: StatCardProps) {
  return (
    <Card className="p-5">

      <div className="flex items-start justify-between gap-4">

        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {formatNumber(value)}
          </p>
        </div>

        <div
          className={cn(
            "rounded-xl p-3",
            colorStyles[color],
          )}
        >
          <Icon size={25} />
        </div>

      </div>

      <p className="mt-4 text-xs text-slate-500">
        {description}
      </p>

    </Card>
  );
}