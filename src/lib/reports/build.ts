import { Prisma } from "@prisma/client";
import { prisma } from "../db";
import { getPlan } from "../benefits/plans";
import { runBenefitEngine } from "../benefits/engine";
import { POINTS_CONFIG } from "../points/rules";
import { pointsForTx } from "../points/engine";
import { NormalizedTx } from "../parse/types";

export type BuildReportInput = {
  userId: string;
  fileId: string;
  planId: string;
  txs: NormalizedTx[];
  /** per-user valuation snapshot; falls back to defaults when omitted */
  valuationCpp?: { cashOutCpp: number; travelCpp: number; transferCpp: number };
};

/**
 * Persist an AnalysisReport, its Transactions, and its BenefitMatches.
 * Idempotent per fileId: if a report already exists it is replaced.
 */
export async function buildReport(input: BuildReportInput) {
  const { userId, fileId, planId, txs } = input;
  if (txs.length === 0) throw new Error("No transactions to analyze");

  const plan = getPlan(planId);

  // Range = min/max tx date
  const dates = txs.map((t) => t.date.getTime());
  const rangeStart = new Date(Math.min(...dates));
  const rangeEnd = new Date(Math.max(...dates));

  // Totals
  let totalSpend = 0;
  let totalCredits = 0;
  for (const t of txs) {
    if (t.amount >= 0) totalSpend += t.amount;
    else totalCredits += t.amount;
  }

  // Per-tx points
  const perTxPoints = txs.map((t) => pointsForTx(t));
  const estPoints = perTxPoints.reduce((a, p) => a + p.pointsEarned, 0);

  // Benefit matches
  const benefitMatches = runBenefitEngine(plan, txs, rangeStart, rangeEnd);

  // Replace any prior report for this file
  await prisma.analysisReport.deleteMany({ where: { fileId } });

  const assumptions = {
    planId: plan.id,
    planLabel: plan.label,
    pointsConfig: {
      base: POINTS_CONFIG.base,
      categoryMultipliers: POINTS_CONFIG.categoryMultipliers.map((r) => ({
        match: r.match.source,
        multiplier: r.multiplier,
        note: r.note,
      })),
      excludeCategories: POINTS_CONFIG.excludeCategories.map((r) => r.source),
      honorExistingPointsColumn: POINTS_CONFIG.honorExistingPointsColumn,
    },
    valuationCpp: input.valuationCpp,
  } as const;

  const report = await prisma.analysisReport.create({
    data: {
      userId,
      fileId,
      planId: plan.id,
      rangeStart,
      rangeEnd,
      totalSpend: new Prisma.Decimal(totalSpend.toFixed(2)),
      totalCredits: new Prisma.Decimal(totalCredits.toFixed(2)),
      txCount: txs.length,
      estPoints,
      assumptions: assumptions as unknown as Prisma.InputJsonValue,
    },
  });

  // Bulk-create transactions; keep index alignment for later benefit lookups
  const createdTxRows = await Promise.all(
    txs.map((t, i) =>
      prisma.transaction.create({
        data: {
          reportId: report.id,
          date: t.date,
          description: t.description,
          statementAs: t.statementAs,
          merchantNorm: t.merchantNorm,
          amount: new Prisma.Decimal(t.amount.toFixed(2)),
          amexCategory: t.amexCategory,
          reference: t.reference,
          rawExtended: t.rawExtended,
          isCredit: t.isCredit,
          isLikelyDuplicate: t.isLikelyDuplicate,
          tags: t.tags,
          pointsEarned: perTxPoints[i].pointsEarned,
          pointsMultiplier: perTxPoints[i].multiplier,
        },
      }),
    ),
  );

  // Map from tx index -> db id
  const idByIndex = createdTxRows.map((r) => r.id);

  // Persist benefit matches using tx db ids
  for (const m of benefitMatches) {
    const matchedTxIds = m.matchedTxIndexes.map((i) => idByIndex[i]);
    const detectedBenefitId = m.benefitId;
    await prisma.benefitMatch.create({
      data: {
        reportId: report.id,
        benefitId: m.benefitId,
        benefitName: m.benefitName,
        cadence: m.cadence,
        periodKey: m.periodKey,
        matchedTxIds,
        matchedAmount: new Prisma.Decimal(m.matchedAmount.toFixed(2)),
        maxValue: new Prisma.Decimal(m.maxValue.toFixed(2)),
        confidence: m.confidence,
        status: "auto",
        notes: m.notes,
      },
    });
    // Tag the linked transactions with their detected benefit
    if (matchedTxIds.length) {
      await prisma.transaction.updateMany({
        where: { id: { in: matchedTxIds } },
        data: { detectedBenefitId },
      });
    }
  }

  return report;
}
