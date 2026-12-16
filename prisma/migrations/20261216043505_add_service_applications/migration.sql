-- CreateEnum
CREATE TYPE "ServiceApplicationStatus" AS ENUM ('NEW', 'CONTACTED', 'DONE');

-- CreateTable
CREATE TABLE "service_applications" (
    "id" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "waNumber" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "cgName" TEXT,
    "status" "ServiceApplicationStatus" NOT NULL DEFAULT 'NEW',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "service_applications_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "service_applications_status_createdAt_idx" ON "service_applications"("status", "createdAt");
