import { addMonths, endOfMonth, format, subMonths } from "date-fns";
import { toMonthlyCost, type BillingCycle } from "@/lib/subscriptions";

type TransactionLite = {
  type: "INCOME" | "EXPENSE";
  amount: number;
  date: Date;
  subscriptionId?: string | null;
};

type SubscriptionLite = {
  type: "INCOME" | "EXPENSE";
  amount: number;
  billingCycle: BillingCycle;
};

export type ForecastPoint = {
  month: string;
  balance: number;
  projected: boolean;
};

/**
 * Historical balance is the true running total of every transaction up to
 * each month-end. The projection then assumes the trailing-3-month average
 * income/expense run-rate of one-off entries continues, plus active
 * subscriptions (expenses subtract, income adds).
 */
export function buildForecast(
  allTransactions: TransactionLite[],
  activeSubscriptions: SubscriptionLite[],
  now: Date,
  monthsBack = 6,
  monthsAhead = 12
): ForecastPoint[] {
  const points: ForecastPoint[] = [];

  for (let i = monthsBack - 1; i >= 0; i--) {
    const boundary = endOfMonth(subMonths(now, i));
    const balance = allTransactions
      .filter((t) => t.date <= boundary)
      .reduce((sum, t) => sum + (t.type === "INCOME" ? t.amount : -t.amount), 0);
    points.push({ month: format(boundary, "MMM ''yy"), balance, projected: false });
  }

  const trailingStart = subMonths(now, 3);
  // Subscription entries are left out here: active ones are added below, and
  // cancelled ones shouldn't carry into the future.
  const trailing = allTransactions.filter(
    (t) => t.date >= trailingStart && !t.subscriptionId
  );
  const avgIncome =
    trailing.filter((t) => t.type === "INCOME").reduce((s, t) => s + t.amount, 0) / 3;
  const avgExpense =
    trailing.filter((t) => t.type === "EXPENSE").reduce((s, t) => s + t.amount, 0) / 3;
  const monthlyRecurringNet = activeSubscriptions.reduce((sum, s) => {
    const monthly = toMonthlyCost(s.amount, s.billingCycle);
    return sum + (s.type === "INCOME" ? monthly : -monthly);
  }, 0);
  const monthlyNet = avgIncome - avgExpense + monthlyRecurringNet;

  let runningBalance = points[points.length - 1]?.balance ?? 0;
  for (let i = 1; i <= monthsAhead; i++) {
    runningBalance += monthlyNet;
    const boundary = endOfMonth(addMonths(now, i));
    points.push({
      month: format(boundary, "MMM ''yy"),
      balance: runningBalance,
      projected: true,
    });
  }

  return points;
}
