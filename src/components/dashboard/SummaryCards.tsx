import { num, pct, rangeLabel, usd } from "@/lib/format";
import { Card, CardBody } from "../ui/Card";

export function SummaryCards({
  rangeStart,
  rangeEnd,
  totalSpend,
  txCount,
  estPoints,
  valuation,
  benefitsCaptured,
  benefitValue,
  utilizationPct,
}: {
  rangeStart: Date;
  rangeEnd: Date;
  totalSpend: number;
  txCount: number;
  estPoints: number;
  valuation: { low: number; mid: number; high: number };
  benefitsCaptured: number;
  benefitValue: number;
  utilizationPct: number;
}) {
  const cards = [
    {
      label: "Date range",
      value: rangeLabel(rangeStart, rangeEnd),
      hint: null,
    },
    {
      label: "Total spend",
      value: usd(totalSpend),
      hint: `${num(txCount)} transactions`,
    },
    {
      label: "Est. MR points",
      value: num(estPoints),
      hint: "Estimate only",
    },
    {
      label: "Point value",
      value: `${usd(valuation.low)} – ${usd(valuation.high)}`,
      hint: `Mid: ${usd(valuation.mid)}`,
    },
    {
      label: "Benefits captured",
      value: `${num(benefitsCaptured)}`,
      hint: `${usd(benefitValue)} in credits`,
    },
    {
      label: "Utilization",
      value: pct(utilizationPct),
      hint: "Of plan max",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
      {cards.map((c) => (
        <Card key={c.label}>
          <CardBody className="py-3">
            <div className="text-[11px] uppercase tracking-wide text-ink-500">
              {c.label}
            </div>
            <div className="mt-1 text-base font-semibold text-ink-900">
              {c.value}
            </div>
            {c.hint && (
              <div className="mt-0.5 text-[11px] text-ink-400">{c.hint}</div>
            )}
          </CardBody>
        </Card>
      ))}
    </div>
  );
}
