import { Card, CardBody, CardHeader } from "../ui/Card";
import { usd } from "@/lib/format";
import type { BenefitRollup } from "@/lib/reports/aggregate";

export function MissedBenefits({ items }: { items: BenefitRollup[] }) {
  return (
    <Card>
      <CardHeader
        title="Likely missed benefits"
        subtitle="Plan credits with no matching activity in this date range"
      />
      <CardBody className="space-y-3">
        {items.length === 0 ? (
          <div className="text-sm text-ink-500">
            Every enabled benefit showed at least some activity. Nice work.
          </div>
        ) : (
          items.map((b) => (
            <div
              key={b.benefitId}
              className="flex items-center justify-between gap-3 rounded-lg border border-ink-100 bg-amber-50/40 p-3"
            >
              <div>
                <div className="text-sm font-medium text-ink-900">
                  {b.benefitName}
                </div>
                <div className="mt-0.5 text-xs text-ink-500">
                  No matching merchants detected
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold text-amber-800">
                  up to {usd(b.maxValue)}
                </div>
                <div className="text-[11px] text-ink-500">per year</div>
              </div>
            </div>
          ))
        )}
      </CardBody>
    </Card>
  );
}
