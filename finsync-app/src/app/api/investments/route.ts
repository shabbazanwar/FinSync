import { allowWrite, tooManyRequests } from "@/lib/rateLimit";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { investmentData } from "@/lib/investmentInput";
import { serializeInvestment } from "@/lib/serializeInvestment";

export async function GET() {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });

  const investments = await prisma.investment.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(investments.map(serializeInvestment));
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });
  if (!(await allowWrite(session.user.id))) return tooManyRequests();

  const { data, error } = await investmentData(session.user.id, await request.json());
  if (!data) return Response.json({ error }, { status: 400 });

  const investment = await prisma.investment.create({
    data: { ...data, userId: session.user.id },
  });

  return Response.json(serializeInvestment(investment), { status: 201 });
}
