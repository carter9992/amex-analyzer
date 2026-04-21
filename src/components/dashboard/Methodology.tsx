import { Card, CardBody, CardHeader } from "../ui/Card";
import type { BenefitPlan } from "@/lib/benefits/types";
import type { ValuationRange } from "@/lib/valuation/engine";
import { POINTS_CONFIG } from "@/lib/points/rules";

export function Methodology({
  plan,
  valuation,
}: {
  plan: BenefitPlan;
  valuation: ValuationRange;
}) {
  return (
    <Card>
      <CardHeader
        title="Assumptions & methodology"
        subtitle="Everything we applied to build this report"
      />
      <CardBody className="space-y-5 text-sm text-ink-700">
        <section>
          <div className="mb-1 font-medium text-ink-900">Benefit plan</div>
          <div className="text-ink-600">
            {plan.label} — {plan.description}
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-ink-600">
            {plan.rules
              .filter((r) => r.enabled)
              .map((r) => (
                <li key={r.id}>
                  <span className="font-medium text-ink-800">{r.name}</span>{" "}
                  — up to ${r.maxValue} / yr, cadence {r.cadence}
                  {r.notes ? ` (${r.notes})` : ""}
                </li>
              ))}
          </ul>
        </section>

        <section>
          <div className="mb-1 font-medium text-ink-900">Points multipliers</div>
          <ul className="list-disc space-y-1 pl-5 text-xs text-ink-600">
            <li>Base: {POINTS_CONFIG.base}x on eligible spend</li>
            {POINTS_CONFIG.categoryMultipliers.map((m, i) => (
              <li key={i}>
                {m.multiplier}x on <code>{m.match.source}</code> — {m.note}
              </li>
            ))}
            <li>
              Excluded categories:{" "}
              {POINTS_CONFIG.excludeCategories.map((r) => r.source).join(", ") ||
                "none"}
            </li>
            {POINTS_CONFIG.honorExistingPointsColumn && (
              <li>Uses a "Points" column from the file when present.</li>
            )}
          </ul>
        </section>

        <section>
          <div className="mb-1 font-medium text-ink-900">Valuation inputs</div>
          <ul className="list-disc space-y-1 pl-5 text-xs text-ink-600">
            {valuation.breakdown.map((b) => (
              <li key={b.preset.key}>
                {b.preset.label}: {(b.cppUsed * 100).toFixed(2)} cpp
              </li>
            ))}
          </ul>
        </section>

        <section className="text-xs text-ink-500">
          Edit config files to change any of the above:{" "}
          <code>src/lib/benefits/plans/</code>, <code>src/lib/points/rules.ts</code>,{" "}
          <code>src/lib/valuation/presets.ts</code>.
        </section>
      </CardBody>
    </Card>
  );
}
