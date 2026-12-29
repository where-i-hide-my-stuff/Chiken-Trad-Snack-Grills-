ALTER TYPE "PaymentMethod" ADD VALUE 'WHISH';

CREATE TYPE "Fulfilment" AS ENUM ('DELIVERY', 'PICKUP');
CREATE TYPE "Branch" AS ENUM ('MAARAKEH', 'ABBASIYEH');
CREATE TYPE "Currency" AS ENUM ('LBP', 'USD');

-- Orders from before this change were all deliveries without a separate fee
ALTER TABLE "Order" ADD COLUMN "fulfilment" "Fulfilment" NOT NULL DEFAULT 'DELIVERY',
ADD COLUMN "branch" "Branch",
ADD COLUMN "areaName" TEXT,
ADD COLUMN "deliveryFeeCents" BIGINT NOT NULL DEFAULT 0,
ADD COLUMN "currency" "Currency" NOT NULL DEFAULT 'LBP',
ADD COLUMN "usdRate" INTEGER,
ADD COLUMN "totalUsdCents" BIGINT;

CREATE TABLE "DeliveryArea" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "feeCents" BIGINT NOT NULL,

    CONSTRAINT "DeliveryArea_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DeliveryArea_name_key" ON "DeliveryArea"("name");

CREATE TABLE "ShopSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "usdRate" INTEGER,
    "opensAt" INTEGER NOT NULL DEFAULT 8,
    "closesAt" INTEGER NOT NULL DEFAULT 24,
    "whatsappMaarakeh" TEXT,
    "whatsappAbbasiyeh" TEXT,

    CONSTRAINT "ShopSettings_pkey" PRIMARY KEY ("id"),
    -- There is only one shop
    CONSTRAINT "ShopSettings_one_row" CHECK ("id" = 1)
);
INSERT INTO "ShopSettings" ("id") VALUES (1);
