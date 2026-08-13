// `amountMinor` is in minor units (kobo) — every Prisma amount field is now
// an Int storing minor units, so this is the one place major units exist.
export function formatCurrency(amountMinor: number, currency: string, rate: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format((amountMinor / 100) * rate);
}

export function formatDate(date: Date | string) {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(date));
}
