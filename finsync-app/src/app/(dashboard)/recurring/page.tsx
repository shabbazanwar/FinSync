import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { RecurringManager } from "@/components/recurring/RecurringManager";
import { getDisplayCurrency } from "@/lib/getUserCurrency";

export default async function RecurringPage() {
  const session = await auth();
  const { currency, rate } = await getDisplayCurrency(session!.user.id);
  const rules = await prisma.recurringTransaction.findMany({
    where: { userId: session!.user.id },
    orderBy: { nextRunDate: "asc" },
  });

  return (
    <div>
      <h1 className="animate-fade-up mb-6 text-2xl font-semibold">Recurring</h1>
      <RecurringManager
        currency={currency}
        rate={rate}
        initialRules={rules.map((r) => ({
          id: r.id,
          type: r.type,
          amount: r.amount,
          category: r.category,
          note: r.note,
          frequency: r.frequency,
          nextRunDate: r.nextRunDate.toISOString(),
          active: r.active,
        }))}
      />
    </div>
  );
}
