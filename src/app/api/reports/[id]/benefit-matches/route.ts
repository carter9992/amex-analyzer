import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";

const schema = z.object({
  matchId: z.string().min(1),
  status: z.enum(["auto", "confirmed", "rejected"]),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const { id: reportId } = await params;

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad request" }, { status: 400 });

  // Ownership check
  const report = await prisma.analysisReport.findFirst({
    where: { id: reportId, userId: user.id },
    select: { id: true },
  });
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.benefitMatch.updateMany({
    where: { id: parsed.data.matchId, reportId },
    data: { status: parsed.data.status },
  });

  return NextResponse.json({ ok: true });
}
