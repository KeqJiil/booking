/*
  Warnings:

  - The values [BOOKING_REQUEST,BOOKING_CONFIRMED,BOOKING_REJECTED,BOOKING_CANCELLED,PAYMENT_SUCCESS,PAYMENT_FAILED,NEW_MESSAGE,REVIEW_RECEIVED,SYSTEM_INFO,SYSTEM_SECURITY] on the enum `NotificationTypes` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `email` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `password` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[reviewer_id,booking_id,property_id]` on the table `Review` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name` to the `Chat` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `status` on the `Chat` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "PaymentStatuses" AS ENUM ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "OutboxEvents" AS ENUM ('REFUND_REQUEST');

-- CreateEnum
CREATE TYPE "OutboxStatuses" AS ENUM ('PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED');

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('usd');

-- CreateEnum
CREATE TYPE "LiveStatusChat" AS ENUM ('DELETED', 'ALIVE');

-- AlterEnum
BEGIN;
CREATE TYPE "NotificationTypes_new" AS ENUM ('forgot_password', 'accound_need_confirmation', 'account_created', 'password_changed', 'new_role_received', 'property_created', 'property_changed', 'property_deleted', 'property_images_updated', 'property_images_added', 'property_images_deleted', 'able_to_leave_review', 'new_review_received', 'new_review_created', 'review_edited', 'booking_created', 'booking_paid', 'booking_expired', 'booking_rejected', 'booking_cancelled', 'booking_confirmed', 'booking_completed', 'chat_created', 'billing_refund');
ALTER TABLE "Notification" ALTER COLUMN "type" TYPE "NotificationTypes_new" USING ("type"::text::"NotificationTypes_new");
ALTER TYPE "NotificationTypes" RENAME TO "NotificationTypes_old";
ALTER TYPE "NotificationTypes_new" RENAME TO "NotificationTypes";
DROP TYPE "public"."NotificationTypes_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "Notification" DROP CONSTRAINT "Notification_user_id_fkey";

-- DropForeignKey
ALTER TABLE "user_settings" DROP CONSTRAINT "user_settings_userId_fkey";

-- DropIndex
DROP INDEX "User_email_key";

-- AlterTable
ALTER TABLE "Chat" ADD COLUMN     "name" TEXT NOT NULL,
DROP COLUMN "status",
ADD COLUMN     "status" "LiveStatusChat" NOT NULL;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "email",
DROP COLUMN "password",
ADD COLUMN     "avatar_url" TEXT,
ADD COLUMN     "payment_account_id" TEXT;

-- CreateTable
CREATE TABLE "AuthCredential" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "isEmailVerified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuthCredential_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "idempotency_key" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "status_code" INTEGER,
    "response" JSONB,
    "user_id" TEXT NOT NULL,
    "expired_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "propertyId" TEXT,

    CONSTRAINT "idempotency_key_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "status" "PaymentStatuses" NOT NULL DEFAULT 'PENDING',
    "amount" INTEGER NOT NULL,
    "currency" "Currency" NOT NULL DEFAULT 'usd',
    "providerPaymentId" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Outbox" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "type" "OutboxEvents" NOT NULL,
    "payload" JSONB NOT NULL,
    "status" "OutboxStatuses" NOT NULL DEFAULT 'PENDING',
    "retries" INTEGER NOT NULL DEFAULT 0,
    "processing_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Outbox_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AuthCredential_userId_key" ON "AuthCredential"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "AuthCredential_email_key" ON "AuthCredential"("email");

-- CreateIndex
CREATE INDEX "idempotency_key_user_id_idx" ON "idempotency_key"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "idempotency_key_key_user_id_key" ON "idempotency_key"("key", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_bookingId_key" ON "Payment"("bookingId");

-- CreateIndex
CREATE UNIQUE INDEX "Review_reviewer_id_booking_id_property_id_key" ON "Review"("reviewer_id", "booking_id", "property_id");

-- AddForeignKey
ALTER TABLE "AuthCredential" ADD CONSTRAINT "AuthCredential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "idempotency_key" ADD CONSTRAINT "idempotency_key_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
