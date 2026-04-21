import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { BENEFIT_PLANS } from "@/lib/benefits/plans";

const schema = z.object({
  cashOutCpp: z.number().min(0).max(0.1),
  travelCpp: z.number().min(0).max(0.1),
  transferCpp: z.number().min(0).max(0.1),
  activePlanId: z.string().refine((v) => !!BENEFIT_PLANS[v], "Unknown plan id"),
});

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  await prisma.valuationProfile.upsert({
    where: { userId: user.id },
    update: parsed.data,
    create: { userId: user.id, ...parsed.data },
  });
  return NextResponse.json({ ok: true });
}
