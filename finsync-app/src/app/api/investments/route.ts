import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { liveValue, supportsLivePrice } from "@/lib/prices";
import { serializeInvestment } from "@/lib/serializeInvestment";
import { investmentSchema } from "@/lib/validations";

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

  const body = await request.json();
  const parsed = investmentSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { symbol, quantity, ...data } = parsed.data;
  let tracked = {};
  if (symbol) {
    if (!quantity || !supportsLivePrice(data.type)) {
      return Response.json(
        { error: "Live prices need a quantity and a stock, ETF or crypto holding" },
        { status: 400 }
      );
    }
    const value = await liveValue(session.user.id, { type: data.type, symbol, quantity });
    if (value === null) {
      const needsKey = data.type !== "CRYPTO" && !process.env.FINNHUB_API_KEY;
      return Response.json(
        {
          error: needsKey
            ? "Stock prices aren't set up yet (FINNHUB_API_KEY is missing)"
            : `Couldn't get a price for ${symbol.toUpperCase()}`,
        },
        { status: 400 }
      );
    }
    tracked = { symbol: symbol.toUpperCase(), quantity, currentValue: value, priceUpdatedAt: new Date() };
  }

  const investment = await prisma.investment.create({
    data: { ...data, ...tracked, userId: session.user.id },
  });

  return Response.json(serializeInvestment(investment), { status: 201 });
}
