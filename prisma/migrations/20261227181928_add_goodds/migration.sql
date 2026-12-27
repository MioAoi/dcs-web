-- CreateTable
CREATE TABLE "Goods" (
    "id" SERIAL NOT NULL,
    "desc" TEXT NOT NULL,
    "price" INTEGER NOT NULL,
    "picture" TEXT NOT NULL,
    "stock" INTEGER NOT NULL,

    CONSTRAINT "Goods_pkey" PRIMARY KEY ("id")
);
