import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

/**
 * Fixed-window rate limiter. Returns true if the call under `key` is allowed.
 * Counts live in the database because serverless hosts such as Vercel run many
 * instances, and each would otherwise keep its own tally.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  // Keys can hold an email or IP address, so only a hash is stored.
  const hash = createHash("sha256").update(key).digest("hex");
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);

  // One statement, so simultaneous requests can't slip past the count.
  const [row] = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${hash}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;

  // Now and then, clear out windows that have ended.
  if (Math.random() < 0.01) {
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lte: now } } });
  }

  return row.count <= limit;
}

export function tooManyRequests() {
  return Response.json({ error: "Too many attempts. Try again later." }, { status: 429 });
}

/** Applied to every route that changes data. */
export async function allowWrite(userId: string) {
  return rateLimit(`write:${userId}`, 60, 60 * 1000);
}

// Vercel and other reverse proxies pass the real client IP in this header.
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}
