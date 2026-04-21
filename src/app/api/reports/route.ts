import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { DEFAULT_PLAN_ID, getPlan } from "@/lib/benefits/plans";
import { parseFile } from "@/lib/parse";
import { normalizeRows } from "@/lib/parse/normalize";
import { buildReport } from "@/lib/reports/build";
import { ensureValuationForUser } from "@/lib/reports/query";
import { readUpload } from "@/lib/storage";
import type { ColumnMap } from "@/lib/parse/types";

const schema = z.object({
  fileId: z.string().min(1),
  planId: z.string().optional(),
  columnMap: z.record(z.string(), z.string()).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });

  const file = await prisma.uploadedFile.findFirst({
    where: { id: parsed.data.fileId, userId: user.id },
  });
  if (!file) return NextResponse.json({ error: "File not found" }, { status: 404 });

  const buf = await readUpload(file.storagePath);
  const ext = path.extname(file.fileName).toLowerCase();
  const { preview, rows } = parseFile(
    buf,
    ext,
    parsed.data.columnMap as ColumnMap | undefined,
  );
  if (!preview.ok) {
    return NextResponse.json(
      { error: "Missing required columns.", preview },
      { status: 422 },
    );
  }

  const { txs, skipped } = normalizeRows(rows, preview.columnMap);
  if (!txs.length)
    return NextResponse.json(
      { error: "No usable transactions found.", skipped: skipped.length },
      { status: 422 },
    );

  const planId = parsed.data.planId || DEFAULT_PLAN_ID;
  void getPlan(planId);
  const valuation = await ensureValuationForUser(user.id);

  const report = await buildReport({
    userId: user.id,
    fileId: file.id,
    planId,
    txs,
    valuationCpp: {
      cashOutCpp: valuation.cashOutCpp,
      travelCpp: valuation.travelCpp,
      transferCpp: valuation.transferCpp,
    },
  });

  return NextResponse.json({ reportId: report.id, skipped: skipped.length });
}
