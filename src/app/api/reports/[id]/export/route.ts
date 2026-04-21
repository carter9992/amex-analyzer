import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getReportForUser } from "@/lib/reports/query";

function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v);
  if (s.includes(",") || s.includes('"') || s.includes("\n"))
    return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const { id } = await params;
  let report;
  try {
    report = await getReportForUser(id, user.id);
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const header = [
    "date",
    "description",
    "merchantNorm",
    "amount",
    "amexCategory",
    "detectedBenefit",
    "pointsEarned",
    "pointsMultiplier",
    "isCredit",
    "isLikelyDuplicate",
    "tags",
    "reference",
  ];
  const lines = [header.join(",")];
  for (const t of report.transactions) {
    lines.push(
      [
        t.date.toISOString().slice(0, 10),
        t.description,
        t.merchantNorm,
        Number(t.amount).toFixed(2),
        t.amexCategory ?? "",
        t.detectedBenefitId ?? "",
        t.pointsEarned,
        t.pointsMultiplier,
        t.isCredit,
        t.isLikelyDuplicate,
        t.tags.join("|"),
        t.reference ?? "",
      ]
        .map(csvCell)
        .join(","),
    );
  }
  const body = lines.join("\n");
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="amex-report-${id}.csv"`,
    },
  });
}
