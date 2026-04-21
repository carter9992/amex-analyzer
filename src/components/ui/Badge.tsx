import { ReactNode } from "react";

type Tone = "neutral" | "success" | "warn" | "danger" | "info" | "gold";

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  const tones: Record<Tone, string> = {
    neutral: "bg-ink-100 text-ink-700",
    success: "bg-emerald-100 text-emerald-800",
    warn: "bg-amber-100 text-amber-800",
    danger: "bg-red-100 text-red-700",
    info: "bg-accent-100 text-accent-700",
    gold: "bg-amber-50 text-gold-600 border border-amber-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function ConfidenceBadge({ confidence }: { confidence: string }) {
  const tone: Tone =
    confidence === "high"
      ? "success"
      : confidence === "medium"
      ? "info"
      : "warn";
  return <Badge tone={tone}>{confidence} confidence</Badge>;
}
