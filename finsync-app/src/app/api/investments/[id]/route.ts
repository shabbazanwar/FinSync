import { allowWrite, tooManyRequests } from "@/lib/rateLimit";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { serializeInvestment } from "@/lib/serializeInvestment";
import { investmentData } from "@/lib/investmentInput";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });
  if (!(await allowWrite(session.user.id))) return tooManyRequests();

  const { id } = await params;
  const existing = await prisma.investment.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return new Response(null, { status: 404 });
  }

  const { data, error } = await investmentData(session.user.id, await request.json());
  if (!data) return Response.json({ error }, { status: 400 });

  const investment = await prisma.investment.update({ where: { id }, data });
  return Response.json(serializeInvestment(investment));
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) return new Response(null, { status: 401 });
  if (!(await allowWrite(session.user.id))) return tooManyRequests();

  const { id } = await params;
  const existing = await prisma.investment.findUnique({ where: { id } });
  if (!existing || existing.userId !== session.user.id) {
    return new Response(null, { status: 404 });
  }

  await prisma.investment.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
