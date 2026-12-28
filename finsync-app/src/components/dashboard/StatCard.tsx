"use client";

import { formatCurrency } from "@/lib/format";
import { useCountUp } from "@/hooks/useCountUp";

export function StatCard({
  label,
  value,
  currency,
  rate,
  tone = "default",
  className = "",
  icon,
  featured = false,
}: {
  label: string;
  value: number;
  currency: string;
  rate: number;
  tone?: "default" | "positive" | "negative";
  className?: string;
  icon?: React.ReactNode;
  featured?: boolean;
}) {
  const animatedValue = useCountUp(value);

  const toneClass =
    tone === "positive"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "negative"
        ? "text-red-600 dark:text-red-400"
        : "text-gray-900 dark:text-gray-50";

  const surface = featured
    ? "border-transparent bg-linear-to-br from-emerald-600 to-teal-700 text-white"
    : "border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900";

  return (
    <div className={`animate-fade-up ui-card ui-lift rounded-2xl border p-5 shadow-sm ${surface} ${className}`}>
      <div className="flex items-start justify-between gap-2">
        <p className={`text-sm ${featured ? "text-emerald-50" : "text-gray-500 dark:text-gray-400"}`}>{label}</p>
        {icon && (
          <span className={`rounded-lg p-1.5 ${featured ? "bg-white/15" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400"}`}>
            {icon}
          </span>
        )}
      </div>
      <p className={`mt-2 text-2xl font-semibold tabular-nums whitespace-nowrap ${featured ? "" : toneClass}`}>
        {formatCurrency(animatedValue, currency, rate)}
      </p>
    </div>
  );
}
