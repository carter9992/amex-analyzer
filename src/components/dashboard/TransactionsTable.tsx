"use client";

import { useMemo, useState } from "react";
import { Card, CardBody, CardHeader } from "../ui/Card";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import { Badge } from "../ui/Badge";
import { shortDate, usd } from "@/lib/format";

type Tx = {
  id: string;
  date: string;
  description: string;
  merchantNorm: string;
  amount: number;
  amexCategory: string | null;
  detectedBenefitId: string | null;
  pointsEarned: number;
  pointsMultiplier: number;
  isCredit: boolean;
  tags: string[];
};

type SortKey = "date" | "description" | "amount" | "amexCategory" | "pointsEarned";

export function TransactionsTable({
  transactions,
  reportId,
}: {
  transactions: Tx[];
  reportId: string;
}) {
  const [q, setQ] = useState("");
  const [onlyBenefit, setOnlyBenefit] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const perPage = 50;

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = transactions;
    if (needle) {
      list = list.filter(
        (t) =>
          t.description.toLowerCase().includes(needle) ||
          t.merchantNorm.toLowerCase().includes(needle) ||
          (t.amexCategory ?? "").toLowerCase().includes(needle),
      );
    }
    if (onlyBenefit) list = list.filter((t) => !!t.detectedBenefitId);
    const sorted = [...list].sort((a, b) => {
      let av: number | string;
      let bv: number | string;
      if (sortKey === "date") {
        av = a.date;
        bv = b.date;
      } else if (sortKey === "amount") {
        av = a.amount;
        bv = b.amount;
      } else if (sortKey === "pointsEarned") {
        av = a.pointsEarned;
        bv = b.pointsEarned;
      } else {
        av = (a[sortKey] ?? "") as string;
        bv = (b[sortKey] ?? "") as string;
      }
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [transactions, q, onlyBenefit, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const pageItems = filtered.slice(page * perPage, (page + 1) * perPage);

  const handleSort = (k: SortKey) => {
    if (k === sortKey) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(k);
      setSortDir("desc");
    }
  };

  return (
    <Card>
      <CardHeader
        title="Transactions"
        subtitle={`${filtered.length.toLocaleString()} of ${transactions.length.toLocaleString()}`}
        right={
          <a
            href={`/api/reports/${reportId}/export`}
            className="rounded-md border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-700 hover:bg-ink-50"
          >
            Export CSV
          </a>
        }
      />
      <CardBody>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search merchant / category / description…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(0);
            }}
            className="max-w-sm"
          />
          <label className="flex items-center gap-2 text-xs text-ink-600">
            <input
              type="checkbox"
              checked={onlyBenefit}
              onChange={(e) => setOnlyBenefit(e.target.checked)}
            />
            Only benefit-matched
          </label>
        </div>
        <div className="overflow-x-auto rounded-md border border-ink-100">
          <table className="min-w-full text-xs">
            <thead className="bg-ink-50 text-ink-600">
              <tr>
                {(
                  [
                    ["date", "Date"],
                    ["description", "Description"],
                    ["amexCategory", "Category"],
                    ["amount", "Amount"],
                    ["pointsEarned", "Points"],
                  ] as [SortKey, string][]
                ).map(([k, label]) => (
                  <th
                    key={k}
                    onClick={() => handleSort(k)}
                    className="cursor-pointer select-none px-3 py-2 text-left font-medium hover:text-ink-900"
                  >
                    {label} {sortKey === k ? (sortDir === "asc" ? "▲" : "▼") : ""}
                  </th>
                ))}
                <th className="px-3 py-2 text-left font-medium">Benefit</th>
                <th className="px-3 py-2 text-left font-medium">Tags</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.map((t) => (
                <tr key={t.id} className="border-t border-ink-100">
                  <td className="whitespace-nowrap px-3 py-2 text-ink-700">
                    {shortDate(t.date)}
                  </td>
                  <td className="max-w-[320px] truncate px-3 py-2 text-ink-900">
                    {t.description}
                  </td>
                  <td className="max-w-[180px] truncate px-3 py-2 text-ink-600">
                    {t.amexCategory}
                  </td>
                  <td
                    className={
                      "whitespace-nowrap px-3 py-2 text-right font-medium " +
                      (t.amount < 0 ? "text-emerald-700" : "text-ink-900")
                    }
                  >
                    {usd(t.amount)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-ink-600">
                    {t.pointsEarned ? t.pointsEarned.toLocaleString() : "—"}
                    {t.pointsMultiplier > 1 && (
                      <span className="ml-1 text-[10px] text-accent-700">
                        {t.pointsMultiplier}x
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    {t.detectedBenefitId ? (
                      <Badge tone="info">{t.detectedBenefitId}</Badge>
                    ) : (
                      <span className="text-ink-400">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    {t.tags.length ? (
                      <div className="flex flex-wrap gap-1">
                        {t.tags.map((tag) => (
                          <Badge key={tag} tone="warn">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-ink-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
              {pageItems.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-6 text-center text-ink-500">
                    No transactions match that filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-500">
          <div>
            Page {page + 1} of {pageCount}
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Prev
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={page >= pageCount - 1}
              onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}
