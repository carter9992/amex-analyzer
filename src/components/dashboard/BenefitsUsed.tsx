import { Card, CardBody, CardHeader } from "../ui/Card";
import { Badge, ConfidenceBadge } from "../ui/Badge";
import { usd } from "@/lib/format";
import type { BenefitRollup } from "@/lib/reports/aggregate";

export function BenefitsUsed({ items }: { items: BenefitRollup[] }) {
  return (
    <Card>
      <CardHeader
        title="Benefits used"
        subtitle="Credits we matched to your transactions"
      />
      <CardBody className="space-y-3">
        {items.length === 0 && (
          <div className="text-sm text-ink-500">
            No benefits matched. Try checking the Needs Review tab or remapping
            columns.
          </div>
        )}
        {items.map((b) => (
          <div
            key={b.benefitId}
            className="flex items-center justify-between gap-3 rounded-lg border border-ink-100 p-3"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <div className="text-sm font-medium text-ink-900">
                  {b.benefitName}
                </div>
                <ConfidenceBadge confidence={b.confidence} />
                <Badge tone="neutral">
                  {b.periodsUsed} of {b.periods || 1} periods
                </Badge>
              </div>
              <div className="mt-1 text-xs text-ink-500">{b.cadence}</div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-emerald-700">
                {usd(b.captured)}
              </div>
              <div className="text-[11px] text-ink-500">
                of {usd(b.maxValue)}
              </div>
            </div>
          </div>
        ))}
      </CardBody>
    </Card>
  );
}
