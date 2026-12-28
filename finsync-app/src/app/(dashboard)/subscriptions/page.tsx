import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SubscriptionsManager } from "@/components/subscriptions/SubscriptionsManager";
import { getDisplayCurrency } from "@/lib/getUserCurrency";

export default async function SubscriptionsPage() {
  const session = await auth();
  const { currency, rate } = await getDisplayCurrency(session!.user.id);
  const subscriptions = await prisma.subscription.findMany({
    where: { userId: session!.user.id },
    orderBy: { nextBillingDate: "asc" },
  });

  return (
    <div>
      <h1 className="animate-fade-up mb-1 text-2xl font-semibold">Subscriptions</h1>
      <p className="mb-6 text-sm text-gray-500 dark:text-gray-400">
        Your schedule of repeating bills and income. On each due date it adds the entry to Transactions for you.
      </p>
      <SubscriptionsManager
        currency={currency}
        rate={rate}
        initialSubscriptions={subscriptions.map((s) => ({
          id: s.id,
          name: s.name,
          type: s.type,
          amount: s.amount,
          billingCycle: s.billingCycle,
          nextBillingDate: s.nextBillingDate.toISOString(),
          category: s.category,
          active: s.active,
        }))}
      />
    </div>
  );
}
