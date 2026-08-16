export type BillingCycle = "WEEKLY" | "MONTHLY" | "YEARLY";

// Normalizes any billing cycle to an equivalent monthly cost.
export function toMonthlyCost(amount: number, cycle: BillingCycle) {
  if (cycle === "WEEKLY") return amount * 4.33;
  if (cycle === "YEARLY") return amount / 12;
  return amount;
}

export function advanceDate(date: Date, cycle: BillingCycle): Date {
  const next = new Date(date);
  if (cycle === "WEEKLY") next.setDate(next.getDate() + 7);
  else if (cycle === "YEARLY") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}
