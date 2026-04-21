"use client";

import { useState } from "react";
import { Card, CardBody, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input, Label, Select } from "../ui/Input";
import { Badge } from "../ui/Badge";

type Initial = {
  cashOutCpp: number;
  travelCpp: number;
  transferCpp: number;
  activePlanId: string;
};

export function SettingsForm({
  initial,
  plans,
}: {
  initial: Initial;
  plans: { id: string; label: string }[];
}) {
  const [state, setState] = useState(initial);
  const [saved, setSaved] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setSaved(null);
    setErr(null);
    setBusy(true);
    const r = await fetch("/api/settings", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(state),
    });
    setBusy(false);
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setErr(j.error || "Could not save.");
      return;
    }
    setSaved("Saved.");
  }

  return (
    <Card>
      <CardHeader
        title="Valuation & plan"
        subtitle="Stored on your account"
      />
      <CardBody className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {(["cashOutCpp", "travelCpp", "transferCpp"] as const).map((k) => (
            <div key={k}>
              <Label>{labelFor(k)}</Label>
              <Input
                type="number"
                step="0.0005"
                min={0}
                max={0.1}
                value={state[k]}
                onChange={(e) =>
                  setState((s) => ({ ...s, [k]: parseFloat(e.target.value) || 0 }))
                }
              />
              <div className="mt-1 text-[11px] text-ink-500">
                {(state[k] * 100).toFixed(2)} cpp
              </div>
            </div>
          ))}
        </div>
        <div className="max-w-sm">
          <Label>Active benefit plan</Label>
          <Select
            value={state.activePlanId}
            onChange={(e) =>
              setState((s) => ({ ...s, activePlanId: e.target.value }))
            }
          >
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={busy}>
            {busy ? "Saving…" : "Save"}
          </Button>
          {saved && <Badge tone="success">{saved}</Badge>}
          {err && <Badge tone="danger">{err}</Badge>}
        </div>
      </CardBody>
    </Card>
  );
}

function labelFor(k: "cashOutCpp" | "travelCpp" | "transferCpp") {
  return {
    cashOutCpp: "Cash Out (dollars per point)",
    travelCpp: "Travel (dollars per point)",
    transferCpp: "Transfer Partners (dollars per point)",
  }[k];
}
