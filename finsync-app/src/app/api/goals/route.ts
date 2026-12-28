import { allowWrite, tooManyRequests } from "@/lib/rateLimit";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { savingsGoalSchema } from "@/lib/validations";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });

  const goals = await prisma.savingsGoal.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(
    goals.map((g) => ({
      ...g,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
    }))
  );
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });
  if (!(await allowWrite(session.user.id))) return tooManyRequests();

  const body = await request.json();
  const parsed = savingsGoalSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const goal = await prisma.savingsGoal.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  return Response.json(
    {
      ...goal,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
    },
    { status: 201 }
  );
}
