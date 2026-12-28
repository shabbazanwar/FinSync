import { prisma } from "@/lib/prisma";

// Prices are looked up in US dollars, then converted to whatever unit the
// user's stored amounts are in. Every failure returns null so that a price
// service being down leaves the last known value in place.

const STALE_AFTER_MS = 5 * 60 * 1000;

async function getJson(url: string) {
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(5000) });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export function supportsLivePrice(type: string) {
  return type === "CRYPTO" || type === "STOCK" || type === "ETF";
}

async function priceInUsd(type: string, symbol: string): Promise<number | null> {
  if (type === "CRYPTO") {
    const key = symbol.toLowerCase();
    const data = await getJson(
      `https://api.coingecko.com/api/v3/simple/price?symbols=${encodeURIComponent(key)}&vs_currencies=usd`
    );
    return data?.[key]?.usd ?? null;
  }

  // Stocks and ETFs need a free key from finnhub.io (US listings).
  const token = process.env.FINNHUB_API_KEY;
  if (!token) return null;
  const data = await getJson(
    `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol.toUpperCase())}&token=${token}`
  );
  return data?.c > 0 ? data.c : null; // Finnhub answers 0 for unknown symbols
}

// With conversion on, stored amounts are naira (see exchangeRate.ts);
// with it off, they are read as the user's chosen currency.
async function usdRate(userId: string): Promise<number | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { currency: true, convertCurrency: true },
  });
  const unit = !user || user.convertCurrency ? "NGN" : user.currency;
  if (unit === "USD") return 1;
  const data = await getJson("https://open.er-api.com/v6/latest/USD");
  return data?.rates?.[unit] ?? null;
}

/** Value of a holding in stored minor units, or null if it can't be priced. */
export async function liveValue(
  userId: string,
  holding: { type: string; symbol: string; quantity: number }
): Promise<number | null> {
  const [price, rate] = await Promise.all([
    priceInUsd(holding.type, holding.symbol),
    usdRate(userId),
  ]);
  if (price === null || rate === null) return null;
  return Math.round(price * rate * holding.quantity * 100);
}

/** Brings tracked holdings up to date if their price is more than 5 minutes old. */
export async function refreshPrices(userId: string) {
  const stale = await prisma.investment.findMany({
    where: {
      userId,
      symbol: { not: null },
      quantity: { not: null },
      OR: [
        { priceUpdatedAt: null },
        { priceUpdatedAt: { lt: new Date(Date.now() - STALE_AFTER_MS) } },
      ],
    },
  });

  await Promise.all(
    stale.map(async (i) => {
      const value = await liveValue(userId, {
        type: i.type,
        symbol: i.symbol!,
        quantity: i.quantity!,
      });
      if (value === null) return;
      await prisma.investment.update({
        where: { id: i.id },
        data: { currentValue: value, priceUpdatedAt: new Date() },
      });
    })
  );
}
