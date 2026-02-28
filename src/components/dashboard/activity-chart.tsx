"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { DailyActivity } from "@/lib/data";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

type MetricKey = "messageCount" | "sessionCount" | "toolCallCount";

const METRICS: { key: MetricKey; label: string; color: string }[] = [
  { key: "messageCount", label: "Messages", color: "var(--chart-1)" },
  { key: "sessionCount", label: "Sessions", color: "var(--chart-2)" },
  { key: "toolCallCount", label: "Tool Calls", color: "var(--chart-3)" },
];

interface ActivityChartProps {
  data: DailyActivity[];
}

function formatChartData(data: DailyActivity[]) {
  return data.slice(-30).map((d) => ({
    ...d,
    label: d.date.slice(5).replace("-", "/"),
  }));
}

function SingleMetricChart({
  data,
  metricKey,
  color,
}: {
  data: ReturnType<typeof formatChartData>;
  metricKey: MetricKey;
  color: string;
}) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id={`color-${metricKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.3} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            color: "var(--popover-foreground)",
            fontSize: "12px",
          }}
        />
        <Area
          type="monotone"
          dataKey={metricKey}
          stroke={color}
          strokeWidth={2}
          fill={`url(#color-${metricKey})`}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function AllMetricsChart({ data }: { data: ReturnType<typeof formatChartData> }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data}>
        <defs>
          {METRICS.map((m) => (
            <linearGradient key={m.key} id={`color-${m.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={m.color} stopOpacity={0.2} />
              <stop offset="95%" stopColor={m.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            color: "var(--popover-foreground)",
            fontSize: "12px",
          }}
        />
        {METRICS.map((m) => (
          <Area
            key={m.key}
            type="monotone"
            dataKey={m.key}
            stroke={m.color}
            strokeWidth={2}
            fill={`url(#color-${m.key})`}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ActivityChart({ data }: ActivityChartProps) {
  const chartData = formatChartData(data);

  return (
    <Tabs defaultValue="all">
      <TabsList>
        <TabsTrigger value="all">All</TabsTrigger>
        {METRICS.map((m) => (
          <TabsTrigger key={m.key} value={m.key}>
            {m.label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="all">
        <AllMetricsChart data={chartData} />
      </TabsContent>
      {METRICS.map((m) => (
        <TabsContent key={m.key} value={m.key}>
          <SingleMetricChart data={chartData} metricKey={m.key} color={m.color} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
