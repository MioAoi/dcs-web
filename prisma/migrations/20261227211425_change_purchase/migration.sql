/*
  Warnings:

  - You are about to drop the column `goodsName` on the `Purchase` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Purchase" DROP COLUMN "goodsName",
ADD COLUMN     "goodsId" INTEGER;
