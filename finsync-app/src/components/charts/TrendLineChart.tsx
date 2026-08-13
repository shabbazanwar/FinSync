"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chartInk, seriesColors } from "@/lib/chartColors";
import { formatCurrency } from "@/lib/format";
import { useTheme } from "@/components/ThemeProvider";

type MonthPoint = { month: string; net: number };

export function TrendLineChart({
  data,
  currency,
  rate,
}: {
  data: MonthPoint[];
  currency: string;
  rate: number;
}) {
  const { theme } = useTheme();
  const ink = chartInk(theme);
  const series = seriesColors(theme);

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid vertical={false} stroke={ink.gridline} />
        <XAxis
          dataKey="month"
          tickLine={false}
          axisLine={{ stroke: ink.gridline }}
          tick={{ fontSize: 12, fill: ink.muted }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={{ fontSize: 12, fill: ink.muted }}
          tickFormatter={(v: number) => formatCurrency(v, currency, rate)}
          width={90}
        />
        <Tooltip
          formatter={(value) => [formatCurrency(Number(value), currency, rate), "Net"]}
          contentStyle={{
            fontSize: 12,
            borderRadius: 8,
            borderColor: ink.gridline,
            backgroundColor: ink.surface,
            color: ink.primary,
          }}
        />
        <Line
          type="monotone"
          dataKey="net"
          name="Net savings"
          stroke={series.income}
          strokeWidth={2}
          dot={{ r: 3 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
