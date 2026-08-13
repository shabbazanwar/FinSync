import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { recurringTransactionSchema } from "@/lib/validations";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });

  const rules = await prisma.recurringTransaction.findMany({
    where: { userId: session.user.id },
    orderBy: { nextRunDate: "asc" },
  });

  return Response.json(rules);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });

  const body = await request.json();
  const parsed = recurringTransactionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const rule = await prisma.recurringTransaction.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  return Response.json(rule, { status: 201 });
}
