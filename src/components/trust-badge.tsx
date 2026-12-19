import type { Trust } from "./account";

export function TrustBadge({ trust }: { trust?: Trust }) {
  if (!trust || trust.score === null) {
    return <span className="rounded-full bg-surface px-2 py-0.5 text-[11px] font-semibold text-muted">New</span>;
  }
  const tone = trust.score >= 90 ? "bg-brand-soft text-brand-deep" : trust.score >= 70 ? "bg-clay-soft text-clay" : "bg-bad/10 text-bad";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tone}`} title={`${trust.onTime} of ${trust.due} payments on time`}>
      {trust.score}% on time
    </span>
  );
}
