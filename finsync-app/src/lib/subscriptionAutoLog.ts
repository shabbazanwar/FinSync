import { prisma } from "@/lib/prisma";
import { advanceDate } from "@/lib/subscriptions";

// Caps how many missed cycles a single dormant subscription can backfill in
// one pass (e.g. a monthly one nobody has triggered in two years) so one
// stale entry can't flood the transaction history in a single request.
const MAX_BACKFILL = 24;

// Subscriptions aren't run by a background scheduler — there isn't one in
// this deployment — so instead, every authenticated dashboard request
// lazily catches up any active subscription whose nextBillingDate has
// passed, auto-logging a real Transaction for each elapsed cycle before the
// page's own data queries run.
export async function processRecurringSubscriptions(userId: string) {
  const now = new Date();
  const due = await prisma.subscription.findMany({
    where: { userId, active: true, nextBillingDate: { lte: now } },
  });

  for (const sub of due) {
    const dates: Date[] = [];
    let nextBillingDate = sub.nextBillingDate;
    while (nextBillingDate <= now && dates.length < MAX_BACKFILL) {
      dates.push(nextBillingDate);
      nextBillingDate = advanceDate(nextBillingDate, sub.billingCycle);
    }
    if (dates.length === 0) continue;

    await prisma.$transaction([
      prisma.transaction.createMany({
        data: dates.map((date) => ({
          userId,
          subscriptionId: sub.id,
          type: sub.type,
          amount: sub.amount,
          category: sub.category,
          note: sub.name,
          date,
        })),
      }),
      prisma.subscription.update({
        where: { id: sub.id },
        data: { nextBillingDate },
      }),
    ]);
  }
}
