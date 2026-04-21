import { NextRequest, NextResponse } from "next/server";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseFile } from "@/lib/parse";
import { writeUpload } from "@/lib/storage";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = new Set([".xlsx", ".xls", ".csv"]);

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File))
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  if (file.size > MAX_BYTES)
    return NextResponse.json({ error: "File too large (max 10MB)." }, { status: 413 });

  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED.has(ext))
    return NextResponse.json(
      { error: "Unsupported file type. Use .xlsx, .xls, or .csv." },
      { status: 400 },
    );

  const buf = Buffer.from(await file.arrayBuffer());
  const { preview } = parseFile(buf, ext);

  const created = await prisma.uploadedFile.create({
    data: {
      userId: user.id,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
      storagePath: "",
    },
  });
  const finalPath = await writeUpload(user.id, created.id, ext, buf);
  await prisma.uploadedFile.update({
    where: { id: created.id },
    data: { storagePath: finalPath },
  });

  return NextResponse.json({ fileId: created.id, preview });
}
