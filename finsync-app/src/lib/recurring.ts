import { prisma } from "@/lib/prisma";
import type { BillingCycle } from "@/lib/subscriptions";

// Caps how many missed cycles a single dormant rule can backfill in one
// pass (e.g. a monthly rule nobody has triggered in two years) so one
// stale rule can't flood the transaction history in a single request.
const MAX_BACKFILL = 24;

export function advanceDate(date: Date, cycle: BillingCycle): Date {
  const next = new Date(date);
  if (cycle === "WEEKLY") next.setDate(next.getDate() + 7);
  else if (cycle === "YEARLY") next.setFullYear(next.getFullYear() + 1);
  else next.setMonth(next.getMonth() + 1);
  return next;
}

// Recurring rules aren't run by a background scheduler — there isn't one
// in this deployment — so instead, every authenticated dashboard request
// lazily catches up any rule whose nextRunDate has passed, auto-logging a
// real Transaction for each elapsed cycle before the page's own data
// queries run.
export async function processRecurringTransactions(userId: string) {
  const now = new Date();
  const due = await prisma.recurringTransaction.findMany({
    where: { userId, active: true, nextRunDate: { lte: now } },
  });

  for (const rule of due) {
    const dates: Date[] = [];
    let nextRunDate = rule.nextRunDate;
    while (nextRunDate <= now && dates.length < MAX_BACKFILL) {
      dates.push(nextRunDate);
      nextRunDate = advanceDate(nextRunDate, rule.frequency);
    }
    if (dates.length === 0) continue;

    await prisma.$transaction([
      prisma.transaction.createMany({
        data: dates.map((date) => ({
          userId,
          type: rule.type,
          amount: rule.amount,
          category: rule.category,
          note: rule.note,
          date,
        })),
      }),
      prisma.recurringTransaction.update({
        where: { id: rule.id },
        data: { nextRunDate },
      }),
    ]);
  }
}
