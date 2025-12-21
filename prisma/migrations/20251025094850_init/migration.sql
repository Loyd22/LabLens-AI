-- CreateEnum
CREATE TYPE "BiomarkerStatus" AS ENUM ('NORMAL', 'HIGH', 'LOW', 'CRITICAL_HIGH', 'CRITICAL_LOW');

-- CreateEnum
CREATE TYPE "TrendDirection" AS ENUM ('IMPROVING', 'DECLINING', 'STABLE');

-- CreateTable
CREATE TABLE "blood_reports" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reportDate" TIMESTAMP(3) NOT NULL,
    "patientName" TEXT,
    "labName" TEXT,
    "notes" TEXT,
    "aiAnalysis" TEXT,
    "summary" TEXT,

    CONSTRAINT "blood_reports_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "biomarkers" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,
    "referenceMin" DOUBLE PRECISION,
    "referenceMax" DOUBLE PRECISION,
    "status" "BiomarkerStatus" NOT NULL DEFAULT 'NORMAL',
    "category" TEXT NOT NULL,
    "previousValue" DOUBLE PRECISION,
    "changePercent" DOUBLE PRECISION,
    "trend" "TrendDirection" NOT NULL DEFAULT 'STABLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "biomarkers_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "biomarkers" ADD CONSTRAINT "biomarkers_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "blood_reports"("id") ON DELETE CASCADE ON UPDATE CASCADE;
