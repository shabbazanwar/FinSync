import { addDays, endOfMonth, format, startOfDay, startOfMonth } from "date-fns";
import type { NotificationType } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

const BILL_NOTICE_DAYS = 3;

/**
 * Creates any notification that is now due. Messages name their month or date,
 * so the message itself is what stops the same alert being raised twice.
 */
export async function syncNotifications(userId: string) {
  const now = new Date();
  const [budgets, expenses, bills, goals, existing] = await Promise.all([
    prisma.budget.findMany({
      where: { userId, month: now.getMonth() + 1, year: now.getFullYear() },
    }),
    prisma.transaction.groupBy({
      by: ["category"],
      where: { userId, type: "EXPENSE", date: { gte: startOfMonth(now), lte: endOfMonth(now) } },
      _sum: { amount: true },
    }),
    prisma.subscription.findMany({
      where: {
        userId,
        active: true,
        type: "EXPENSE",
        nextBillingDate: { gte: startOfDay(now), lte: addDays(now, BILL_NOTICE_DAYS) },
      },
    }),
    prisma.savingsGoal.findMany({ where: { userId } }),
    prisma.notification.findMany({ where: { userId }, select: { message: true } }),
  ]);

  const due: { type: NotificationType; message: string }[] = [];
  const month = format(now, "MMMM yyyy");

  for (const b of budgets) {
    const spent = expenses.find((e) => e.category === b.category)?._sum.amount ?? 0;
    if (spent > b.monthlyLimit) {
      due.push({ type: "BUDGET_WARNING", message: `You're over your ${b.category} budget for ${month}.` });
    } else if (spent >= b.monthlyLimit * 0.9) {
      due.push({ type: "BUDGET_WARNING", message: `You've used 90% or more of your ${b.category} budget for ${month}.` });
    }
  }
  for (const s of bills) {
    due.push({ type: "BILL_REMINDER", message: `${s.name} is due on ${format(s.nextBillingDate, "d MMM yyyy")}.` });
  }
  for (const g of goals) {
    if (g.currentAmount >= g.targetAmount) {
      due.push({ type: "GOAL_ACHIEVED", message: `You reached your savings goal "${g.title}".` });
    }
  }

  const seen = new Set(existing.map((n) => n.message));
  const fresh = due.filter((n) => !seen.has(n.message));
  if (fresh.length) {
    await prisma.notification.createMany({ data: fresh.map((n) => ({ ...n, userId })) });
  }
}
