"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  Card,
  CardHeader,
  CardContent,
} from "@/components/ui/card";

interface GateStatusChartProps {
  pending: number;
  scanned: number;
}

export function GateStatusChart({
  pending,
  scanned,
}: GateStatusChartProps) {
  const total = pending + scanned;

  const percentage =
    total > 0
      ? Math.round((scanned / total) * 100)
      : 0;

  const data = [
    {
      name: "Scanned In",
      value: scanned,
      color: "#10b981",
    },
    {
      name: "Pending",
      value: pending,
      color: "#f59e0b",
    },
  ];

  const chartData =
    total > 0
      ? data
      : [
          {
            name: "No tickets",
            value: 1,
            color: "#e2e8f0",
          },
        ];

  return (
    <Card>

      <CardHeader>
        <h3 className="font-semibold text-slate-900">
          Gate-In Distribution
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Container entry status overview
        </p>
      </CardHeader>

      <CardContent>

        <div className="relative h-56">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                innerRadius="65%"
                outerRadius="88%"
                paddingAngle={total > 0 ? 3 : 0}
                stroke="none"
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.color}
                  />
                ))}
              </Pie>

              {total > 0 && <Tooltip />}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

            <span className="text-3xl font-bold text-slate-900">
              {percentage}%
            </span>

            <span className="text-xs text-slate-500">
              Scanned In
            </span>

          </div>

        </div>

        <div className="mt-4 space-y-3">

          {data.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between"
            >

              <div className="flex items-center gap-2">

                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="text-sm text-slate-600">
                  {item.name}
                </span>

              </div>

              <span className="font-semibold text-slate-900">
                {item.value}
              </span>

            </div>
          ))}

        </div>

      </CardContent>

    </Card>
  );
}