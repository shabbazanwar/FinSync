import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { NotificationBell } from "@/components/dashboard/NotificationBell";
import { processRecurringSubscriptions } from "@/lib/subscriptionAutoLog";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  await processRecurringSubscriptions(session.user.id);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { username: true },
  });

  return (
    <div className="flex">
      <Sidebar userName={session.user.name} username={user?.username} />
      <NotificationBell />
      <main className="ui-page min-h-screen min-w-0 flex-1 overflow-y-auto p-4 pt-20 pb-24 sm:p-8 sm:pt-20 sm:pb-24 lg:pt-8 lg:pb-8">
        {children}
      </main>
    </div>
  );
}
