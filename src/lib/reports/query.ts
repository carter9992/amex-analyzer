import { prisma } from "../db";

/** Throws 404-style if the report doesn't belong to the user. */
export async function getReportForUser(reportId: string, userId: string) {
  const report = await prisma.analysisReport.findFirst({
    where: { id: reportId, userId },
    include: {
      file: true,
      transactions: { orderBy: { date: "desc" } },
      benefitMatches: true,
    },
  });
  if (!report) throw new Error("Report not found");
  return report;
}

export async function listReportsForUser(userId: string) {
  return prisma.analysisReport.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { file: true },
  });
}

export async function getValuationForUser(userId: string) {
  return prisma.valuationProfile.findUnique({ where: { userId } });
}

export async function ensureValuationForUser(userId: string) {
  const existing = await prisma.valuationProfile.findUnique({ where: { userId } });
  if (existing) return existing;
  return prisma.valuationProfile.create({ data: { userId } });
}
