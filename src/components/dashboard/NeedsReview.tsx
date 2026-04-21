"use client";

import { useState, useTransition } from "react";
import { Card, CardBody, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { usd } from "@/lib/format";

type Review = {
  benefitId: string;
  benefitName: string;
  matches: {
    id: string;
    periodKey: string;
    matchedAmount: string | number;
    status: string;
  }[];
};

export function NeedsReview({
  reportId,
  items,
}: {
  reportId: string;
  items: Review[];
}) {
  const [states, setStates] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      items.flatMap((i) => i.matches.map((m) => [m.id, m.status])),
    ),
  );
  const [busy, startTransition] = useTransition();

  async function update(matchId: string, status: "confirmed" | "rejected") {
    const prev = states[matchId];
    setStates((s) => ({ ...s, [matchId]: status }));
    startTransition(async () => {
      const r = await fetch(`/api/reports/${reportId}/benefit-matches`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ matchId, status }),
      });
      if (!r.ok) setStates((s) => ({ ...s, [matchId]: prev }));
    });
  }

  if (!items.length) {
    return (
      <Card>
        <CardHeader title="Needs review" subtitle="Low-confidence matches" />
        <CardBody>
          <div className="text-sm text-ink-500">Nothing to review.</div>
        </CardBody>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Needs review"
        subtitle="Low-confidence matches — confirm or reject to update totals on refresh"
      />
      <CardBody className="space-y-4">
        {items.map((b) => (
          <div key={b.benefitId} className="rounded-lg border border-ink-100 p-3">
            <div className="mb-2 text-sm font-medium text-ink-900">
              {b.benefitName}
            </div>
            <div className="space-y-2">
              {b.matches.map((m) => {
                const state = states[m.id];
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Badge tone="neutral">{m.periodKey}</Badge>
                      <span className="text-ink-700">
                        matched {usd(Number(m.matchedAmount))}
                      </span>
                      <Badge
                        tone={
                          state === "confirmed"
                            ? "success"
                            : state === "rejected"
                            ? "danger"
                            : "warn"
                        }
                      >
                        {state}
                      </Badge>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={busy || state === "confirmed"}
                        onClick={() => update(m.id, "confirmed")}
                      >
                        Confirm
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        disabled={busy || state === "rejected"}
                        onClick={() => update(m.id, "rejected")}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div className="text-[11px] text-ink-400">
          Reloading the report recomputes totals against your confirmations.
        </div>
      </CardBody>
    </Card>
  );
}
