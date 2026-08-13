-- Convert every monetary column from Decimal(12,2) (major units) to
-- Integer (minor units / kobo), per TXN-02 of the FinSync spec: money is
-- never stored as a floating-point-adjacent type.
--
-- Hand-written (not Prisma's default lossy cast) so existing values are
-- correctly scaled by 100 and rounded, not truncated. NOT NULL / DEFAULT
-- are preserved automatically by Postgres across a compatible type change.

ALTER TABLE "Transaction"
  ALTER COLUMN "amount" TYPE INTEGER USING ROUND("amount" * 100)::INTEGER;

ALTER TABLE "Budget"
  ALTER COLUMN "monthlyLimit" TYPE INTEGER USING ROUND("monthlyLimit" * 100)::INTEGER;

ALTER TABLE "SavingsGoal"
  ALTER COLUMN "targetAmount" TYPE INTEGER USING ROUND("targetAmount" * 100)::INTEGER,
  ALTER COLUMN "currentAmount" TYPE INTEGER USING ROUND("currentAmount" * 100)::INTEGER;

ALTER TABLE "Subscription"
  ALTER COLUMN "amount" TYPE INTEGER USING ROUND("amount" * 100)::INTEGER;

ALTER TABLE "Investment"
  ALTER COLUMN "costBasis" TYPE INTEGER USING ROUND("costBasis" * 100)::INTEGER,
  ALTER COLUMN "currentValue" TYPE INTEGER USING ROUND("currentValue" * 100)::INTEGER;
