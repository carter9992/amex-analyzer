import { Card, CardBody, CardHeader } from "../ui/Card";
import { num, usd } from "@/lib/format";
import { POINTS_ASSUMPTIONS_NOTE } from "@/lib/points/rules";
import { VALUATION_DISCLAIMER } from "@/lib/valuation/presets";
import type { ValuationRange } from "@/lib/valuation/engine";

export function PointsPanel({
  points,
  valuation,
}: {
  points: number;
  valuation: ValuationRange;
}) {
  return (
    <Card>
      <CardHeader
        title="Points & valuation"
        subtitle="Estimates only — see Assumptions for methodology"
      />
      <CardBody className="space-y-4">
        <div>
          <div className="text-[11px] uppercase tracking-wide text-ink-500">
            Estimated Membership Rewards earned
          </div>
          <div className="text-3xl font-semibold text-ink-900">
            {num(points)}
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {valuation.breakdown.map((b) => (
            <div
              key={b.preset.key}
              className="rounded-lg border border-ink-100 bg-white p-3"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-ink-900">
                  {b.preset.label}
                </div>
                <div className="text-xs text-ink-500">
                  {(b.cppUsed * 100).toFixed(2)} cpp
                </div>
              </div>
              <div className="mt-1 text-lg font-semibold text-ink-900">
                {usd(b.dollarValue)}
              </div>
              <div className="mt-0.5 text-[11px] text-ink-500">
                {b.preset.description}
              </div>
            </div>
          ))}
        </div>
        <div className="rounded-md border border-ink-100 bg-ink-50 p-3 text-xs text-ink-600">
          <div className="font-medium text-ink-800">Why a range?</div>
          {VALUATION_DISCLAIMER} {POINTS_ASSUMPTIONS_NOTE}
        </div>
      </CardBody>
    </Card>
  );
}
