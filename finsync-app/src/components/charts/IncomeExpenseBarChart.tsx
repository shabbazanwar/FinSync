"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { chartInk, seriesColors } from "@/lib/chartColors";
import { formatCurrency } from "@/lib/format";
import { useTheme } from "@/components/ThemeProvider";

type MonthPoint = { month: string; income: number; expense: number };

export function IncomeExpenseBarChart({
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
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} barGap={4}>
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
          formatter={(value) => formatCurrency(Number(value), currency, rate)}
          contentStyle={{
            fontSize: 12,
            borderRadius: 8,
            borderColor: ink.gridline,
            backgroundColor: ink.surface,
            color: ink.primary,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: ink.secondary }} />
        <Bar
          dataKey="income"
          name="Income"
          fill={series.income}
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="expense"
          name="Expense"
          fill={series.expense}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
