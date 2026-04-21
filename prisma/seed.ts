import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";
import { parseFile } from "../src/lib/parse";
import { normalizeRows } from "../src/lib/parse/normalize";
import { buildReport } from "../src/lib/reports/build";
import { DEFAULT_PLAN_ID } from "../src/lib/benefits/plans";

const prisma = new PrismaClient();

const DEMO_EMAIL = "demo@amex-analyzer.local";
const DEMO_PASSWORD = "demo1234!";
// Prefer a private real-data file if present (for local dev against your
// actual export); fall back to the committed synthetic demo-sample.xlsx.
const SAMPLE = (() => {
  const privatePath = path.join(
    process.cwd(),
    "samples",
    "private",
    "activity-2025-sample.xlsx",
  );
  if (fs.existsSync(privatePath)) return privatePath;
  return path.join(process.cwd(), "samples", "demo-sample.xlsx");
})();

async function main() {
  if (!fs.existsSync(SAMPLE)) {
    console.warn(`Sample file not found at ${SAMPLE} — skipping demo import.`);
  }

  const existing = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (existing) {
    console.log(`Demo user already exists (${DEMO_EMAIL}). Resetting their data…`);
    await prisma.uploadedFile.deleteMany({ where: { userId: existing.id } });
  }

  const user = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { passwordHash: await hashPassword(DEMO_PASSWORD) },
    create: {
      email: DEMO_EMAIL,
      passwordHash: await hashPassword(DEMO_PASSWORD),
      valuation: { create: {} },
    },
  });
  console.log(`Demo user: ${user.email}  (password: ${DEMO_PASSWORD})`);

  if (!fs.existsSync(SAMPLE)) {
    console.log("No sample to import — seed complete.");
    return;
  }

  const buf = fs.readFileSync(SAMPLE);
  const uploadDir = path.join(
    process.env.UPLOAD_DIR || "./uploads",
    user.id,
  );
  fs.mkdirSync(uploadDir, { recursive: true });

  const file = await prisma.uploadedFile.create({
    data: {
      userId: user.id,
      fileName: "activity-2025-sample.xlsx",
      mimeType:
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      sizeBytes: buf.byteLength,
      storagePath: "",
    },
  });
  const storagePath = path.join(uploadDir, `${file.id}.xlsx`);
  fs.writeFileSync(storagePath, buf);
  await prisma.uploadedFile.update({
    where: { id: file.id },
    data: { storagePath },
  });

  const { preview, rows } = parseFile(buf, ".xlsx");
  if (!preview.ok) {
    throw new Error(
      `Seed parse failed: missing ${preview.missingRequired.join(", ")}`,
    );
  }
  const { txs, skipped } = normalizeRows(rows, preview.columnMap);
  console.log(
    `Parsed ${txs.length} transactions (${skipped.length} skipped) — sheet "${preview.sheetName}", header row ${
      (preview.headerRowIndex ?? 0) + 1
    }`,
  );

  const report = await buildReport({
    userId: user.id,
    fileId: file.id,
    planId: DEFAULT_PLAN_ID,
    txs,
  });
  const range = `${report.rangeStart.toISOString().slice(0, 10)}..${report.rangeEnd.toISOString().slice(0, 10)}`;
  console.log(
    `Built report ${report.id}: ${report.txCount} txs, $${Number(
      report.totalSpend,
    ).toFixed(2)} spend, ${report.estPoints.toLocaleString()} pts, range ${range}`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
