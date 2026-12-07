-- CreateEnum
CREATE TYPE "FeedCategory" AS ENUM ('VISIT', 'SHOP', 'BOOKING', 'OTHER');

-- CreateTable
CREATE TABLE "Feed" (
    "id" SERIAL NOT NULL,
    "category" "FeedCategory" NOT NULL,
    "type" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "payload" JSONB NOT NULL,

    CONSTRAINT "Feed_pkey" PRIMARY KEY ("id")
);
