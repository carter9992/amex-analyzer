"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardBody, CardHeader } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { usd } from "@/lib/format";
import type { CardSimulationView } from "@/lib/cards/serialize";
import type { Insight } from "@/lib/cards/insights";

export function CardComparison({
  sims,
  currentCardId,
  insights,
}: {
  sims: CardSimulationView[];
  currentCardId: string;
  insights: Insight[];
}) {
  const best = sims[0];
  const current = sims.find((s) => s.cardId === currentCardId) ?? best;
  const delta = best.netValueUsd - current.netValueUsd;
  const chartData = sims.map((s) => ({
    name: s.cardName,
    net: s.netValueUsd,
    current: s.cardId === currentCardId,
  }));

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title="Card comparison"
          subtitle="Simulates how each card would have performed on this exact spend"
        />
        <CardBody className="grid gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <div className="text-[11px] uppercase tracking-wide text-emerald-700">
              Best card for you
            </div>
            <div className="mt-1 text-lg font-semibold text-emerald-900">
              {best.cardName}
            </div>
            <div className="mt-1 text-2xl font-semibold text-emerald-900">
              {usd(best.netValueUsd)}
            </div>
            <div className="mt-0.5 text-xs text-emerald-700">net annual value</div>
          </div>
          <div className="rounded-lg border border-ink-200 bg-white p-4">
            <div className="text-[11px] uppercase tracking-wide text-ink-500">
              Your current card
            </div>
            <div className="mt-1 text-lg font-semibold text-ink-900">
              {current.cardName}
            </div>
            <div className="mt-1 text-2xl font-semibold text-ink-900">
              {usd(current.netValueUsd)}
            </div>
          </div>
          <div
            className={`rounded-lg border p-4 ${
              delta > 0
                ? "border-amber-200 bg-amber-50"
                : "border-ink-200 bg-white"
            }`}
          >
            <div className="text-[11px] uppercase tracking-wide text-ink-500">
              Delta vs current
            </div>
            <div
              className={`mt-1 text-2xl font-semibold ${
                delta > 0 ? "text-amber-800" : "text-ink-900"
              }`}
            >
              {delta > 0 ? `+${usd(delta)}` : usd(delta)}
            </div>
            <div className="mt-0.5 text-xs text-ink-500">
              {delta > 100
                ? "Switching could pay off"
                : delta > 0
                ? "Small edge — likely not worth switching"
                : "You're on the optimal card for this spend"}
            </div>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Net annual value by card" />
        <CardBody className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" fontSize={10} interval={0} angle={-20} textAnchor="end" height={70} />
              <YAxis fontSize={11} tickFormatter={(v) => `$${Math.round(v)}`} />
              <Tooltip formatter={(v: number) => usd(v)} />
              <Bar dataKey="net" radius={[3, 3, 0, 0]}>
                {chartData.map((d, i) => (
                  <Cell
                    key={i}
                    fill={
                      d.current ? "#94a3b8" : i === 0 ? "#059669" : "#094a8e"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Full comparison"
          subtitle="Rewards and benefits are yearly estimates; portal-only bonuses are ignored in MVP."
        />
        <CardBody>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="text-ink-600">
                <tr className="border-b border-ink-100">
                  <th className="px-3 py-2 text-left font-medium">Card</th>
                  <th className="px-3 py-2 text-right font-medium">Rewards</th>
                  <th className="px-3 py-2 text-right font-medium">Benefits</th>
                  <th className="px-3 py-2 text-right font-medium">Annual fee</th>
                  <th className="px-3 py-2 text-right font-medium">Net value</th>
                  <th className="px-3 py-2 text-right font-medium">
                    Δ vs current
                  </th>
                </tr>
              </thead>
              <tbody>
                {sims.map((s, i) => {
                  const isCurrent = s.cardId === currentCardId;
                  const d = s.netValueUsd - current.netValueUsd;
                  return (
                    <tr
                      key={s.cardId}
                      className={`border-b border-ink-100 ${
                        i === 0 ? "bg-emerald-50/40" : ""
                      }`}
                    >
                      <td className="whitespace-nowrap px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-ink-900">
                            {s.cardName}
                          </span>
                          {isCurrent && <Badge tone="neutral">current</Badge>}
                          {i === 0 && !isCurrent && (
                            <Badge tone="success">best</Badge>
                          )}
                        </div>
                        <div className="text-[11px] text-ink-500">
                          {s.issuer}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right text-ink-900">
                        {usd(s.rewardsValueUsd)}
                        <div className="text-[10px] text-ink-500">
                          {s.isCash
                            ? "cashback"
                            : `${s.pointsEarned.toLocaleString()} @ ${(s.defaultCpp * 100).toFixed(2)} cpp`}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right text-ink-900">
                        {usd(s.benefitsValueUsd)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right text-ink-700">
                        {usd(-s.annualFee)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2 text-right text-sm font-semibold text-ink-900">
                        {usd(s.netValueUsd)}
                      </td>
                      <td
                        className={`whitespace-nowrap px-3 py-2 text-right font-medium ${
                          d > 0
                            ? "text-emerald-700"
                            : d < 0
                            ? "text-red-600"
                            : "text-ink-500"
                        }`}
                      >
                        {isCurrent ? "—" : d >= 0 ? `+${usd(d)}` : usd(d)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Per-card benefit estimates"
          subtitle="Each card's benefits discounted by observed usage"
        />
        <CardBody className="grid gap-4 md:grid-cols-2">
          {sims.map((s) => (
            <div key={s.cardId} className="rounded-lg border border-ink-100 p-3">
              <div className="text-sm font-medium text-ink-900">
                {s.cardName}
              </div>
              <div className="mt-2 space-y-1 text-xs">
                {s.benefitBreakdown.length === 0 && (
                  <div className="text-ink-400">No benefits on this card.</div>
                )}
                {s.benefitBreakdown.map((b) => (
                  <div key={b.id} className="flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <div className="truncate text-ink-800">{b.name}</div>
                      <div className="text-[11px] text-ink-500">
                        {b.estimatedUsagePct}% of {usd(b.maxValue)} est. captured
                      </div>
                    </div>
                    <div className="whitespace-nowrap text-right text-ink-900">
                      {usd(b.estimatedValue)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardBody>
      </Card>

      {insights.length > 0 && (
        <Card>
          <CardHeader title="Insights" />
          <CardBody className="space-y-2">
            {insights.map((i, idx) => (
              <div
                key={idx}
                className={`rounded-md border p-3 text-sm ${
                  i.tone === "positive"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : i.tone === "warn"
                    ? "border-amber-200 bg-amber-50 text-amber-900"
                    : "border-ink-100 bg-white text-ink-800"
                }`}
              >
                {i.text}
              </div>
            ))}
          </CardBody>
        </Card>
      )}
    </div>
  );
}
