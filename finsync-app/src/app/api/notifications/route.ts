import { auth } from "@/auth";
import { syncNotifications } from "@/lib/notifications";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });

  await syncNotifications(session.user.id);
  const notifications = await prisma.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return Response.json(notifications);
}
