import type { CircleView } from "@/lib/circles";

export function StatusPill({ circle }: { circle: CircleView }) {
  const [label, tone] =
    circle.status === "forming"
      ? ["Forming", "bg-clay-soft text-clay"]
      : circle.status === "done"
        ? ["Completed", "bg-surface text-muted"]
        : ["Active", "bg-brand-soft text-brand-deep"];
  return <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${tone}`}>{label}</span>;
}
