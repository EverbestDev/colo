"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CircleView } from "@/lib/circles";
import { send, useAccount, type Me } from "@/components/account";
import { RequireAuth } from "@/components/require-auth";
import { StatusPill } from "@/components/status-pill";
import { ArrowIcon, AvatarStack, ClockIcon, PlusIcon, ProgressRing } from "@/components/ui";
import { daysUntil, formatDate, formatPi, frequencyLabel } from "@/lib/format";
import { PI_LABEL } from "@/lib/config";

type NextUp = { circle: CircleView; kind: "pay" | "collect"; other: string; due: string; paid: number; expected: number };

function nextUp(circles: CircleView[], uid: string): NextUp | null {
  const items: NextUp[] = [];
  for (const c of circles) {
    const round = c.rounds.find((r) => r.number === c.currentRound);
    if (!round) continue;
    const collector = c.members.find((m) => m.uid === round.recipientUid);
    if (round.recipientUid === uid) {
      items.push({ circle: c, kind: "collect", other: "", due: round.due, paid: round.paid.length, expected: round.expected });
    } else if (!round.paid.some((p) => p.payerUid === uid)) {
      items.push({ circle: c, kind: "pay", other: collector?.username ?? "", due: round.due, paid: round.paid.length, expected: round.expected });
    }
  }
  return items.sort((a, b) => a.due.localeCompare(b.due))[0] ?? null;
}

export default function HomePage() {
  return (
    <RequireAuth>
      <Home />
    </RequireAuth>
  );
}

function Home() {
  const { me } = useAccount();
  const [circles, setCircles] = useState<CircleView[] | null>(null);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    let active = true;
    send("/api/circles", "GET")
      .then((d) => active && setCircles(d.circles))
      .catch(() => active && setCircles([]));
    return () => {
      active = false;
    };
  }, []);

  if (!me) return null;
  const hour = new Date(now).getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const up = circles ? nextUp(circles, me.uid) : null;
  const saved = (circles ?? []).reduce((sum, c) => sum + c.rounds.reduce((s, r) => s + (r.paid.some((p) => p.payerUid === me.uid) ? c.amount : 0), 0), 0);
  const activeCount = (circles ?? []).filter((c) => c.status !== "done").length;

  return (
    <section className="wrap flex flex-col gap-6 py-6 md:py-10">
      <div>
        <p className="text-sm text-muted">{greeting},</p>
        <h1 className="font-display text-3xl md:text-4xl">@{me.username}</h1>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <NextUpCard up={up} loading={circles === null} now={now} />
        <Stats me={me} saved={saved} activeCount={activeCount} />
      </div>

      <div className="flex items-end justify-between">
        <h2 className="font-display text-2xl">Your circles</h2>
        <Link href="/new" className="hidden items-center gap-1 text-sm font-semibold text-brand-deep md:flex">
          <PlusIcon className="size-4" /> New circle
        </Link>
      </div>

      {circles === null && <div className="h-36 animate-pulse rounded-[20px] bg-surface" />}
      {circles?.length === 0 && (
        <div className="card flex flex-col items-center gap-3 p-8 text-center">
          <span className="grid size-14 place-items-center rounded-[18px] bg-brand-soft text-brand-deep"><PlusIcon className="size-6" /></span>
          <p className="font-display text-xl">No circles yet</p>
          <p className="max-w-[22rem] text-sm text-muted">Start one for your friends, family or office, or open an invite link someone sent you.</p>
          <Link href="/new" className="btn btn-brand mt-1">Start a circle</Link>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {circles?.map((c) => {
          const round = c.rounds.find((r) => r.number === c.currentRound);
          const collector = c.members.find((m) => m.uid === round?.recipientUid);
          const progress = c.status === "forming" ? c.members.length / c.size : c.rounds.filter((r) => r.complete).length / c.size;
          return (
            <Link key={c.code} href={`/c/${c.code}`} className="card flex flex-col gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-display text-lg">{c.name}</p>
                  <p className="text-xs text-muted">{formatPi(c.amount)} · {frequencyLabel(c.periodDays).toLowerCase()} · pot {formatPi(c.pot)}</p>
                </div>
                <StatusPill circle={c} />
              </div>
              <div className="h-1.5 rounded-full bg-line">
                <div className="h-1.5 rounded-full bg-brand" style={{ width: `${Math.max(progress * 100, 4)}%` }} />
              </div>
              <div className="flex items-center justify-between gap-3 text-sm">
                <AvatarStack names={c.members.map((m) => m.username)} />
                <span className="truncate text-muted">
                  {c.status === "forming"
                    ? `${c.members.length}/${c.size} joined`
                    : round
                      ? `${collector?.uid === me.uid ? "You collect" : `@${collector?.username} collects`} · ${formatDate(round.due)}`
                      : "Completed"}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function NextUpCard({ up, loading, now }: { up: NextUp | null; loading: boolean; now: number }) {
  if (loading) return <div className="card-dark h-48 animate-pulse" />;
  if (!up) {
    return (
      <div className="card-dark flex flex-col justify-between gap-6 p-6">
        <div>
          <p className="eyebrow text-white/60">Next up</p>
          <p className="mt-2 font-display text-2xl">Nothing due right now</p>
          <p className="mt-1 text-sm text-white/65">Start a circle and invite your people. It begins once everyone joins.</p>
        </div>
        <Link href="/new" className="btn w-fit bg-white text-ink">Start a circle <ArrowIcon className="size-4" /></Link>
      </div>
    );
  }
  const days = daysUntil(up.due, now);
  const when = days < 0 ? `${-days} day${days === -1 ? "" : "s"} overdue` : days === 0 ? "due today" : `in ${days} day${days === 1 ? "" : "s"}`;
  return (
    <Link href={`/c/${up.circle.code}`} className="card-dark flex flex-col gap-6 p-6 transition hover:brightness-110">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-white/60">{up.kind === "pay" ? "You pay next" : "You collect next"}</p>
          <p className="mt-2 font-display text-[38px] leading-none">{formatPi(up.kind === "pay" ? up.circle.amount : up.circle.pot)}</p>
          <p className="mt-2 text-sm text-white/70">
            {up.kind === "pay" ? `to @${up.other} · ${up.circle.name}` : `from ${up.expected} members · ${up.circle.name}`}
          </p>
        </div>
        <ProgressRing value={up.paid / up.expected} size={70}>
          <span className="text-sm font-bold">{up.paid}/{up.expected}</span>
        </ProgressRing>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${days < 0 ? "bg-bad/90" : "bg-white/12"}`}>
          <ClockIcon className="size-4" /> {formatDate(up.due)} · {when}
        </span>
        <span className="flex items-center gap-1 text-sm font-semibold">{up.kind === "pay" ? "Pay now" : "View"} <ArrowIcon className="size-4" /></span>
      </div>
    </Link>
  );
}

function Stats({ me, saved, activeCount }: { me: Me; saved: number; activeCount: number }) {
  const score = me.trust?.score;
  return (
    <div className="grid grid-cols-3 gap-3 lg:grid-cols-1 lg:grid-rows-3">
      <Stat label="Active circles" value={String(activeCount)} />
      <Stat label={`Paid in (${PI_LABEL})`} value={saved.toLocaleString("en", { maximumFractionDigits: 2 })} />
      <Stat label="On-time score" value={score === null || score === undefined ? "New" : `${score}%`} tone={score === null || score === undefined ? "" : score >= 90 ? "text-brand-deep" : "text-clay"} />
    </div>
  );
}

function Stat({ label, value, tone = "" }: { label: string; value: string; tone?: string }) {
  return (
    <div className="card flex flex-col justify-center gap-1 p-4 lg:flex-row lg:items-center lg:justify-between">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className={`truncate font-display text-lg md:text-xl ${tone}`}>{value}</p>
    </div>
  );
}
