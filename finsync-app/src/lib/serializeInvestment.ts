// BigInt columns can't go into JSON or client props; amounts stay well within
// Number's exact integer range.
export function serializeInvestment<
  T extends { costBasis: bigint; currentValue: bigint },
>(investment: T) {
  return {
    ...investment,
    costBasis: Number(investment.costBasis),
    currentValue: Number(investment.currentValue),
  };
}
