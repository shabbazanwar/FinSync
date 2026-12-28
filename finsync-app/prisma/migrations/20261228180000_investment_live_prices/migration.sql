-- Live prices: what to look up and how much is held. BIGINT because INTEGER
-- tops out near 21 million in major units, less than one bitcoin in naira.
ALTER TABLE "Investment"
  ALTER COLUMN "costBasis" TYPE BIGINT,
  ALTER COLUMN "currentValue" TYPE BIGINT,
  ADD COLUMN "symbol" TEXT,
  ADD COLUMN "quantity" DOUBLE PRECISION,
  ADD COLUMN "priceUpdatedAt" TIMESTAMP(3);
