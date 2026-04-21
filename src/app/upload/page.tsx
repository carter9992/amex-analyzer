import { AppShell } from "@/components/layout/AppShell";
import { UploadFlow } from "@/components/upload/UploadFlow";
import { requireUser } from "@/lib/auth";
import { listPlans } from "@/lib/benefits/plans";
import { COPY } from "@/lib/copy";

export default async function UploadPage() {
  const user = await requireUser();
  const plans = listPlans().map((p) => ({ id: p.id, label: p.label }));
  return (
    <AppShell email={user.email}>
      <div className="mb-5">
        <h1 className="text-2xl font-semibold text-ink-900">{COPY.upload.title}</h1>
        <p className="mt-1 text-sm text-ink-500">{COPY.upload.sub}</p>
      </div>
      <UploadFlow plans={plans} />
      <p className="mt-6 text-xs text-ink-400">{COPY.privacy}</p>
    </AppShell>
  );
}
