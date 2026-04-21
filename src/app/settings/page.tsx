import { AppShell } from "@/components/layout/AppShell";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { requireUser } from "@/lib/auth";
import { listPlans } from "@/lib/benefits/plans";
import { ensureValuationForUser } from "@/lib/reports/query";

export default async function SettingsPage() {
  const user = await requireUser();
  const profile = await ensureValuationForUser(user.id);
  const plans = listPlans().map((p) => ({ id: p.id, label: p.label }));
  return (
    <AppShell email={user.email}>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-ink-900">Settings</h1>
        <p className="mt-1 text-sm text-ink-500">
          Tune valuation assumptions and pick the default benefit plan. These
          apply to new analyses; previously saved reports keep a frozen copy of
          the settings they ran with.
        </p>
      </div>
      <SettingsForm
        initial={{
          cashOutCpp: profile.cashOutCpp,
          travelCpp: profile.travelCpp,
          transferCpp: profile.transferCpp,
          activePlanId: profile.activePlanId,
        }}
        plans={plans}
      />
    </AppShell>
  );
}
