import Link from "next/link";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { requireUser } from "@/lib/auth";
import { listReportsForUser } from "@/lib/reports/query";
import { rangeLabel, usd } from "@/lib/format";

export default async function Dashboard() {
  const user = await requireUser();
  const reports = await listReportsForUser(user.id);

  return (
    <AppShell email={user.email}>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">Your reports</h1>
          <p className="mt-1 text-sm text-ink-500">
            Upload an Amex export to build a new benefits + points report.
          </p>
        </div>
        <Link href="/upload">
          <Button>New upload</Button>
        </Link>
      </div>

      {reports.length === 0 ? (
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="text-sm text-ink-500">
              No reports yet. Start by uploading your annual Amex Platinum export.
            </div>
            <Link href="/upload">
              <Button>Upload a file</Button>
            </Link>
          </CardBody>
        </Card>
      ) : (
        <div className="grid gap-3">
          {reports.map((r) => (
            <Link key={r.id} href={`/reports/${r.id}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader
                  title={r.file.fileName}
                  subtitle={rangeLabel(r.rangeStart, r.rangeEnd)}
                  right={<Badge tone="info">{r.planId}</Badge>}
                />
                <CardBody className="flex flex-wrap gap-6 text-sm">
                  <Metric label="Transactions" value={r.txCount.toLocaleString()} />
                  <Metric label="Total spend" value={usd(Number(r.totalSpend))} />
                  <Metric label="Credits" value={usd(Number(r.totalCredits))} />
                  <Metric
                    label="Est. points"
                    value={r.estPoints.toLocaleString()}
                  />
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-ink-500">
        {label}
      </div>
      <div className="text-sm font-semibold text-ink-900">{value}</div>
    </div>
  );
}
