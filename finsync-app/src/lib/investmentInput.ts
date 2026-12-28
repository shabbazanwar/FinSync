import { liveValue, supportsLivePrice } from "@/lib/prices";
import { rateLimit } from "@/lib/rateLimit";
import { investmentSchema } from "@/lib/validations";

/** Validates a holding and, if it has a symbol, prices it. */
export async function investmentData(userId: string, body: unknown) {
  const parsed = investmentSchema.safeParse(body);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { symbol, quantity, ...data } = parsed.data;
  if (!symbol) {
    return { data: { ...data, symbol: null, quantity: null, priceUpdatedAt: null } };
  }
  if (!quantity || !supportsLivePrice(data.type)) {
    return { error: "Live prices need a quantity and a stock, ETF or crypto holding" };
  }

  if (!(await rateLimit(`price:${userId}`, 20, 10 * 60 * 1000))) {
    return { error: "Too many price lookups. Try again in a few minutes." };
  }

  const value = await liveValue(userId, { type: data.type, symbol, quantity });
  if (value === null) {
    const needsKey = data.type !== "CRYPTO" && !process.env.FINNHUB_API_KEY;
    return {
      error: needsKey
        ? "Stock prices aren't set up yet (FINNHUB_API_KEY is missing)"
        : `Couldn't get a price for ${symbol.toUpperCase()}`,
    };
  }
  return {
    data: {
      ...data,
      symbol: symbol.toUpperCase(),
      quantity,
      currentValue: value,
      priceUpdatedAt: new Date(),
    },
  };
}
