-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UploadedFile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "storagePath" TEXT NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UploadedFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnalysisReport" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "rangeStart" TIMESTAMP(3) NOT NULL,
    "rangeEnd" TIMESTAMP(3) NOT NULL,
    "totalSpend" DECIMAL(12,2) NOT NULL,
    "totalCredits" DECIMAL(12,2) NOT NULL,
    "txCount" INTEGER NOT NULL,
    "estPoints" INTEGER NOT NULL,
    "assumptions" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnalysisReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Transaction" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "description" TEXT NOT NULL,
    "statementAs" TEXT,
    "merchantNorm" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "amexCategory" TEXT,
    "reference" TEXT,
    "rawExtended" TEXT,
    "isCredit" BOOLEAN NOT NULL DEFAULT false,
    "isLikelyDuplicate" BOOLEAN NOT NULL DEFAULT false,
    "detectedBenefitId" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "pointsEarned" INTEGER NOT NULL DEFAULT 0,
    "pointsMultiplier" DOUBLE PRECISION NOT NULL DEFAULT 1,

    CONSTRAINT "Transaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BenefitMatch" (
    "id" TEXT NOT NULL,
    "reportId" TEXT NOT NULL,
    "benefitId" TEXT NOT NULL,
    "benefitName" TEXT NOT NULL,
    "cadence" TEXT NOT NULL,
    "periodKey" TEXT NOT NULL,
    "matchedTxIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "matchedAmount" DECIMAL(10,2) NOT NULL,
    "maxValue" DECIMAL(10,2) NOT NULL,
    "confidence" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'auto',
    "notes" TEXT,

    CONSTRAINT "BenefitMatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ValuationProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cashOutCpp" DOUBLE PRECISION NOT NULL DEFAULT 0.006,
    "travelCpp" DOUBLE PRECISION NOT NULL DEFAULT 0.010,
    "transferCpp" DOUBLE PRECISION NOT NULL DEFAULT 0.015,
    "activePlanId" TEXT NOT NULL DEFAULT 'us_consumer_platinum_2025',

    CONSTRAINT "ValuationProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "UploadedFile_userId_idx" ON "UploadedFile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "AnalysisReport_fileId_key" ON "AnalysisReport"("fileId");

-- CreateIndex
CREATE INDEX "AnalysisReport_userId_createdAt_idx" ON "AnalysisReport"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Transaction_reportId_date_idx" ON "Transaction"("reportId", "date");

-- CreateIndex
CREATE INDEX "Transaction_reportId_merchantNorm_idx" ON "Transaction"("reportId", "merchantNorm");

-- CreateIndex
CREATE INDEX "BenefitMatch_reportId_benefitId_idx" ON "BenefitMatch"("reportId", "benefitId");

-- CreateIndex
CREATE UNIQUE INDEX "BenefitMatch_reportId_benefitId_periodKey_key" ON "BenefitMatch"("reportId", "benefitId", "periodKey");

-- CreateIndex
CREATE UNIQUE INDEX "ValuationProfile_userId_key" ON "ValuationProfile"("userId");

-- AddForeignKey
ALTER TABLE "UploadedFile" ADD CONSTRAINT "UploadedFile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnalysisReport" ADD CONSTRAINT "AnalysisReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnalysisReport" ADD CONSTRAINT "AnalysisReport_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "UploadedFile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Transaction" ADD CONSTRAINT "Transaction_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "AnalysisReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BenefitMatch" ADD CONSTRAINT "BenefitMatch_reportId_fkey" FOREIGN KEY ("reportId") REFERENCES "AnalysisReport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ValuationProfile" ADD CONSTRAINT "ValuationProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
