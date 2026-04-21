import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { BenefitsUsed } from "@/components/dashboard/BenefitsUsed";
import { MissedBenefits } from "@/components/dashboard/MissedBenefits";
import { PointsPanel } from "@/components/dashboard/PointsPanel";
import {
  BenefitValueChart,
  CategoryChart,
  MonthlySpendChart,
} from "@/components/dashboard/Charts";
import { TransactionsTable } from "@/components/dashboard/TransactionsTable";
import { NeedsReview } from "@/components/dashboard/NeedsReview";
import { Methodology } from "@/components/dashboard/Methodology";
import { CardComparison } from "@/components/dashboard/CardComparison";
import { requireUser } from "@/lib/auth";
import { getReportForUser, getValuationForUser } from "@/lib/reports/query";
import { rollupBenefits } from "@/lib/reports/aggregate";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { usd } from "@/lib/format";
import { CARD_CATALOG, CURRENT_CARD_ID } from "@/lib/cards/catalog";
import { simulateCatalog } from "@/lib/cards/engine";
import { computeSignals } from "@/lib/cards/signals";
import { toNormalizedTx } from "@/lib/cards/fromDb";
import { generateInsights } from "@/lib/cards/insights";
import { serializeSim } from "@/lib/cards/serialize";

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;
  let report;
  try {
    report = await getReportForUser(id, user.id);
  } catch {
    notFound();
  }
  const profile = await getValuationForUser(user.id);
  const agg = rollupBenefits(report, profile ?? undefined);

  // Card comparison
  const normalizedTxs = toNormalizedTx(report.transactions);
  const signals = computeSignals(normalizedTxs);
  const sims = simulateCatalog(CARD_CATALOG, normalizedTxs);
  const insights = generateInsights(sims, CURRENT_CARD_ID, signals);

  const reviewItems = agg.needsReview.map((r) => ({
    benefitId: r.benefitId,
    benefitName: r.benefitName,
    matches: r.matches.map((m) => ({
      id: m.id,
      periodKey: m.periodKey,
      matchedAmount: Number(m.matchedAmount),
      status: m.status,
    })),
  }));

  const bestCaptured = agg.captured[0];

  return (
    <AppShell email={user.email}>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink-900">
          {report.file.fileName}
        </h1>
        <p className="mt-1 text-sm text-ink-500">Plan: {agg.plan.label}</p>
      </div>

      <SummaryCards
        rangeStart={report.rangeStart}
        rangeEnd={report.rangeEnd}
        totalSpend={Number(report.totalSpend)}
        txCount={report.txCount}
        estPoints={report.estPoints}
        valuation={agg.valuation}
        benefitsCaptured={agg.captured.length}
        benefitValue={agg.totals.capturedValue}
        utilizationPct={agg.totals.utilizationPct}
      />

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        {bestCaptured && (
          <Card>
            <CardHeader
              title="Best value captured"
              subtitle="Your single highest-value benefit match"
            />
            <CardBody>
              <div className="text-sm font-medium text-ink-900">
                {bestCaptured.benefitName}
              </div>
              <div className="mt-1 text-2xl font-semibold text-emerald-700">
                {usd(bestCaptured.captured)}
              </div>
              <div className="mt-1 text-xs text-ink-500">
                of {usd(bestCaptured.maxValue)} annual max
              </div>
            </CardBody>
          </Card>
        )}
        <Card>
          <CardHeader
            title="What you probably missed"
            subtitle="Unused benefits in this date range"
          />
          <CardBody>
            <div className="text-2xl font-semibold text-amber-700">
              {usd(agg.missed.reduce((a, b) => a + b.maxValue, 0))}
            </div>
            <div className="mt-1 text-xs text-ink-500">
              {agg.missed.length} benefits with no matches
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Valuation range" subtitle="Points × cents-per-point" />
          <CardBody>
            <div className="text-2xl font-semibold text-ink-900">
              {usd(agg.valuation.low)} – {usd(agg.valuation.high)}
            </div>
            <div className="mt-1 text-xs text-ink-500">
              mid: {usd(agg.valuation.mid)}
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <BenefitsUsed items={agg.captured} />
        <MissedBenefits items={agg.missed} />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <PointsPanel points={report.estPoints} valuation={agg.valuation} />
        <BenefitValueChart
          capturedValue={agg.totals.capturedValue}
          missedValue={Math.max(
            agg.totals.maxValue - agg.totals.capturedValue,
            0,
          )}
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <MonthlySpendChart data={agg.monthlySeries} />
        <CategoryChart data={agg.categorySeries} />
      </div>

      <div className="mt-6">
        <NeedsReview reportId={report.id} items={reviewItems} />
      </div>

      <div className="mt-6">
        <TransactionsTable
          reportId={report.id}
          transactions={report.transactions.map((t) => ({
            id: t.id,
            date: t.date.toISOString(),
            description: t.description,
            merchantNorm: t.merchantNorm,
            amount: Number(t.amount),
            amexCategory: t.amexCategory,
            detectedBenefitId: t.detectedBenefitId,
            pointsEarned: t.pointsEarned,
            pointsMultiplier: t.pointsMultiplier,
            isCredit: t.isCredit,
            tags: t.tags,
          }))}
        />
      </div>

      <div className="mt-6">
        <CardComparison
          sims={sims.map(serializeSim)}
          currentCardId={CURRENT_CARD_ID}
          insights={insights}
        />
      </div>

      <div className="mt-6">
        <Methodology plan={agg.plan} valuation={agg.valuation} />
      </div>
    </AppShell>
  );
}
