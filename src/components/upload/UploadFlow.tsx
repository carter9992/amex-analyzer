"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardBody, CardHeader } from "../ui/Card";
import { Button } from "../ui/Button";
import { Label, Select } from "../ui/Input";
import { Badge } from "../ui/Badge";
import type {
  ColumnKey,
  ColumnMap,
  ParsePreview,
} from "@/lib/parse/types";

type UploadResponse = { fileId: string; preview: ParsePreview };

const COLUMN_LABELS: Record<ColumnKey, string> = {
  date: "Date",
  description: "Description",
  amount: "Amount",
  extendedDetails: "Extended Details",
  statementAs: "Statement As",
  address: "Address",
  cityState: "City / State",
  zip: "Zip",
  country: "Country",
  reference: "Reference",
  category: "Category",
  points: "Points (if present)",
};

const REMAPPABLE: ColumnKey[] = [
  "date",
  "description",
  "amount",
  "extendedDetails",
  "statementAs",
  "category",
  "reference",
  "points",
];

export function UploadFlow({ plans }: { plans: { id: string; label: string }[] }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [resp, setResp] = useState<UploadResponse | null>(null);
  const [columnMap, setColumnMap] = useState<ColumnMap>({});
  const [planId, setPlanId] = useState(plans[0]?.id ?? "");
  const [showRemap, setShowRemap] = useState(false);

  async function upload(f: File) {
    setUploading(true);
    setErr(null);
    const fd = new FormData();
    fd.append("file", f);
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    setUploading(false);
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setErr(j.error || "Upload failed.");
      return;
    }
    const j: UploadResponse = await r.json();
    setResp(j);
    setColumnMap(j.preview.columnMap ?? {});
    setShowRemap(j.preview.missingRequired.length > 0);
  }

  async function analyze() {
    if (!resp) return;
    setAnalyzing(true);
    setErr(null);
    const r = await fetch("/api/reports", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fileId: resp.fileId,
        planId,
        columnMap,
      }),
    });
    setAnalyzing(false);
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setErr(j.error || "Analysis failed.");
      return;
    }
    const j = await r.json();
    router.push(`/reports/${j.reportId}`);
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title="Upload your Amex export"
          subtitle=".xlsx, .xls, or .csv — max 10 MB"
        />
        <CardBody>
          <label
            className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-ink-200 bg-ink-50 px-6 py-8 text-sm text-ink-500 hover:border-ink-400 hover:text-ink-700"
          >
            <input
              type="file"
              className="sr-only"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) {
                  setFile(f);
                  upload(f);
                }
              }}
            />
            <div className="font-medium">
              {uploading
                ? "Uploading & parsing…"
                : file
                ? file.name
                : "Drop or choose a file"}
            </div>
            <div className="mt-1 text-xs text-ink-400">
              We'll detect the transaction table automatically.
            </div>
          </label>
        </CardBody>
      </Card>

      {err && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}

      {resp && (
        <Card>
          <CardHeader
            title="Detected columns"
            subtitle={
              resp.preview.sheetName
                ? `Sheet: ${resp.preview.sheetName}${
                    resp.preview.headerRowIndex !== null
                      ? ` · header row ${resp.preview.headerRowIndex + 1}`
                      : ""
                  } · ${resp.preview.rowCount} data rows`
                : "No sheet detected"
            }
            right={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowRemap((v) => !v)}
              >
                {showRemap ? "Hide" : "Columns look wrong? Remap"}
              </Button>
            }
          />
          <CardBody className="space-y-4">
            <div className="flex flex-wrap gap-2 text-xs">
              {(Object.keys(resp.preview.columnMap) as ColumnKey[]).map((k) => (
                <Badge key={k} tone="neutral">
                  {COLUMN_LABELS[k]}: {resp.preview.columnMap[k]}
                </Badge>
              ))}
              {resp.preview.missingRequired.map((k) => (
                <Badge key={k} tone="danger">
                  Missing: {COLUMN_LABELS[k]}
                </Badge>
              ))}
            </div>

            {showRemap && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {REMAPPABLE.map((k) => (
                  <div key={k}>
                    <Label>{COLUMN_LABELS[k]}</Label>
                    <Select
                      value={columnMap[k] ?? ""}
                      onChange={(e) =>
                        setColumnMap((m) => ({
                          ...m,
                          [k]: e.target.value || undefined,
                        }))
                      }
                    >
                      <option value="">— (none) —</option>
                      {resp.preview.headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </Select>
                  </div>
                ))}
              </div>
            )}

            {resp.preview.sampleRows.length > 0 && (
              <div className="overflow-x-auto rounded-md border border-ink-200">
                <table className="min-w-full text-xs">
                  <thead className="bg-ink-50 text-ink-600">
                    <tr>
                      {resp.preview.headers.map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-medium">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {resp.preview.sampleRows.map((r, i) => (
                      <tr key={i} className="border-t border-ink-100">
                        {resp.preview.headers.map((h) => (
                          <td
                            key={h}
                            className="max-w-[200px] truncate px-3 py-2 text-ink-700"
                          >
                            {String(r[h] ?? "").slice(0, 80)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="flex flex-wrap items-end gap-3 border-t border-ink-100 pt-3">
              <div className="w-56">
                <Label>Benefit plan</Label>
                <Select
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value)}
                >
                  {plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </Select>
              </div>
              <Button
                onClick={analyze}
                disabled={
                  analyzing ||
                  ["date", "description", "amount"].some(
                    (k) => !columnMap[k as ColumnKey],
                  )
                }
              >
                {analyzing ? "Analyzing…" : "Run analysis"}
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
