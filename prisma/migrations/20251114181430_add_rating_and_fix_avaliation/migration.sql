/*
  Warnings:

  - You are about to alter the column `price` on the `Product` table. The data in that column could be lost. The data in that column will be cast from `Decimal(65,30)` to `Integer`.

*/
-- AlterTable
ALTER TABLE "Product" ALTER COLUMN "price" SET DATA TYPE INTEGER,
ALTER COLUMN "avaliation" SET DEFAULT 0,
ALTER COLUMN "avaliation" SET DATA TYPE DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "Rating" (
    "id" BIGSERIAL NOT NULL,
    "rating" INTEGER NOT NULL,
    "products_id" BIGINT NOT NULL,
    "user_id_user" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rating_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Rating_products_id_user_id_user_key" ON "Rating"("products_id", "user_id_user");

-- AddForeignKey
ALTER TABLE "Rating" ADD CONSTRAINT "Rating_products_id_fkey" FOREIGN KEY ("products_id") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rating" ADD CONSTRAINT "Rating_user_id_user_fkey" FOREIGN KEY ("user_id_user") REFERENCES "User"("id_user") ON DELETE RESTRICT ON UPDATE CASCADE;
