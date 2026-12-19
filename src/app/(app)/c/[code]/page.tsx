"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import type { CircleView, Member, Round } from "@/lib/circles";
import { send, useAccount } from "@/components/account";
import { StatusPill } from "@/components/status-pill";
import { TrustBadge } from "@/components/trust-badge";
import { ArrowIcon, Avatar, AvatarStack, CheckIcon, ClockIcon, CopyIcon, ProgressRing, ShieldIcon } from "@/components/ui";
import { explorerTx } from "@/lib/config";
import { formatDate, formatPi, frequencyLabel, shortAddress } from "@/lib/format";

const POLL_MS = 20_000;

export default function CirclePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { me, status } = useAccount();
  const [circle, setCircle] = useState<CircleView | null>(null);
  const [isMember, setIsMember] = useState(false);
  const [missing, setMissing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await send(`/api/circles/${code}`, "GET");
      setCircle(data.circle);
      setIsMember(data.isMember);
    } catch {
      setMissing(true);
    }
  }, [code]);

  const verify = useCallback(
    async (manual = false) => {
      setChecking(true);
      try {
        const { found } = await send(`/api/circles/${code}`, "POST", { action: "verify" });
        if (manual) setMessage(found ? `Confirmed ${found} new payment${found > 1 ? "s" : ""} on the Pi blockchain.` : "Nothing new yet. Transfers can take a few seconds to show.");
        await load();
      } catch (err) {
        if (manual) setMessage(err instanceof Error ? err.message : String(err));
      } finally {
        setChecking(false);
      }
    },
    [code, load],
  );

  useEffect(() => {
    let active = true;
    send(`/api/circles/${code}`, "GET")
      .then((data) => {
        if (!active) return;
        setCircle(data.circle);
        setIsMember(data.isMember);
      })
      .catch(() => active && setMissing(true));
    return () => {
      active = false;
    };
  }, [code, me?.uid]);

  const running = circle?.status === "active";
  useEffect(() => {
    if (!running || !isMember) return;
    const timer = setInterval(() => document.visibilityState === "visible" && verify(), POLL_MS);
    return () => clearInterval(timer);
  }, [running, isMember, verify]);

  if (missing) {
    return (
      <section className="wrap max-w-[480px] py-16 text-center">
        <h1 className="font-display text-3xl">Circle not found</h1>
        <p className="mt-2 text-muted">Check the invite link, or ask the person who sent it.</p>
        <Link href="/" className="btn btn-ink mt-6">Go home</Link>
      </section>
    );
  }
  if (!circle || status === "loading") {
    return (
      <div className="wrap flex flex-col gap-4 py-8">
        <div className="card-dark h-52 animate-pulse" />
        <div className="h-40 animate-pulse rounded-[20px] bg-surface" />
      </div>
    );
  }

  if (!isMember) return <Invite circle={circle} onJoined={load} />;

  const byUid = new Map(circle.members.map((m) => [m.uid, m]));
  const round = circle.rounds.find((r) => r.number === circle.currentRound) ?? null;

  return (
    <section className="wrap flex flex-col gap-5 py-6 md:py-10">
      <Hero circle={circle} round={round} byUid={byUid} meUid={me?.uid} />

      {circle.status === "forming" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ShareCard circle={circle} />
          <Members circle={circle} />
        </div>
      )}

      {round && me && (
        <div className="grid gap-4 lg:grid-cols-2">
          <RoundAction circle={circle} round={round} meUid={me.uid} byUid={byUid} checking={checking} onCheck={() => verify(true)} message={message} />
          <RoundProgress circle={circle} round={round} />
        </div>
      )}

      {circle.status === "done" && (
        <div className="card flex items-center gap-4 bg-brand-soft p-6">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-white"><CheckIcon className="size-6" /></span>
          <div>
            <p className="font-display text-xl">Circle complete</p>
            <p className="text-sm text-muted">Everyone has collected the pot once. Start a new circle with the same people any time.</p>
          </div>
        </div>
      )}

      {circle.status !== "forming" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Schedule circle={circle} byUid={byUid} />
          <Members circle={circle} />
        </div>
      )}
    </section>
  );
}

function Hero({ circle, round, byUid, meUid }: { circle: CircleView; round: Round | null; byUid: Map<string, Member>; meUid?: string }) {
  const collector = round?.recipientUid ? byUid.get(round.recipientUid) : undefined;
  const ringValue = circle.status === "forming" ? circle.members.length / circle.size : round ? round.paid.length / round.expected : 1;
  return (
    <div className="card-dark flex flex-col gap-6 p-6 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill circle={circle} />
            {round && <span className="text-xs text-white/60">Round {round.number} of {circle.size}</span>}
          </div>
          <h1 className="mt-2 truncate font-display text-[clamp(28px,5vw,40px)] leading-tight">{circle.name}</h1>
          <p className="text-sm text-white/65">
            {formatPi(circle.amount)} each · {frequencyLabel(circle.periodDays).toLowerCase()} · {circle.size} people
          </p>
        </div>
        <ProgressRing value={ringValue} size={84} stroke={8}>
          <span className="text-sm font-bold leading-tight">
            {circle.status === "forming" ? `${circle.members.length}/${circle.size}` : round ? `${round.paid.length}/${round.expected}` : "Done"}
            <span className="block text-[10px] font-medium text-white/60">{circle.status === "forming" ? "joined" : round ? "paid" : ""}</span>
          </span>
        </ProgressRing>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs text-white/60">{round ? (collector?.uid === meUid ? "You collect" : `@${collector?.username} collects`) : circle.status === "forming" ? "Pot each round" : "Each round paid out"}</p>
          <p className="font-display text-4xl">{formatPi(circle.pot)}</p>
        </div>
        {round && (
          <span className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${round.overdue ? "bg-bad/90" : "bg-white/12"}`}>
            <ClockIcon className="size-4" /> Due {formatDate(round.due)}
          </span>
        )}
      </div>
    </div>
  );
}

function Invite({ circle, onJoined }: { circle: CircleView; onJoined: () => void }) {
  const { me } = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const creator = circle.members.find((m) => m.uid === circle.creatorUid);
  const open = circle.size - circle.members.length;
  const canJoin = circle.status === "forming" && open > 0;

  return (
    <section className="wrap flex max-w-[520px] flex-col gap-4 py-8">
      <div className="card overflow-hidden">
        <div className="card-dark rounded-b-none p-6">
          <div className="flex items-center gap-3">
            {creator && <Avatar name={creator.username} size={44} />}
            <p className="text-sm text-white/75">
              <b className="text-white">@{creator?.username}</b> invited you to a savings circle
            </p>
          </div>
          <h1 className="mt-5 font-display text-4xl leading-tight">{circle.name}</h1>
          <p className="mt-1 text-white/65">Collect {formatPi(circle.pot)} when it&apos;s your turn</p>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line border-b border-line text-center">
          <Fact label="You pay" value={formatPi(circle.amount)} />
          <Fact label="How often" value={frequencyLabel(circle.periodDays)} />
          <Fact label="People" value={String(circle.size)} />
        </div>
        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-center justify-between gap-3">
            <AvatarStack names={circle.members.map((m) => m.username)} max={6} size={32} />
            <span className="text-sm font-semibold text-muted">{canJoin ? `${open} ${open === 1 ? "spot" : "spots"} left` : "Circle is full"}</span>
          </div>
          {canJoin &&
            (me ? (
              <button
                className="btn btn-brand w-full"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError(null);
                  try {
                    await send(`/api/circles/${circle.code}`, "POST", { action: "join" });
                    onJoined();
                  } catch (err) {
                    setError(err instanceof Error ? err.message : String(err));
                    setBusy(false);
                  }
                }}
              >
                {busy ? "Joining…" : "Join this circle"}
              </button>
            ) : (
              <Link href={`/signin?next=/c/${circle.code}`} className="btn btn-brand w-full">
                Sign in with Pi to join <ArrowIcon className="size-4" />
              </Link>
            ))}
          {error && <p className="rounded-[12px] bg-bad/10 px-3 py-2 text-sm font-semibold text-bad">{error}</p>}
        </div>
      </div>
      <div className="card flex gap-3 p-4 text-sm">
        <ShieldIcon className="size-5 shrink-0 text-brand-deep" />
        <p className="text-muted">Nobody holds the pot. You pay each round&apos;s collector directly from Pi Wallet, and Colo confirms it on the Pi blockchain.</p>
      </div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-2 py-4">
      <p className="text-[11px] font-semibold text-muted">{label}</p>
      <p className="truncate font-semibold">{value}</p>
    </div>
  );
}

function ShareCard({ circle }: { circle: CircleView }) {
  const [copied, setCopied] = useState(false);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/c/${circle.code}`;
  const text = `Join my savings circle "${circle.name}" on Colo: ${formatPi(circle.amount)} each, ${frequencyLabel(circle.periodDays).toLowerCase()}. Nobody holds the pot. ${link}`;
  const open = circle.size - circle.members.length;
  return (
    <div className="card flex flex-col gap-4 p-6">
      <div>
        <p className="font-display text-xl">Invite {open} more {open === 1 ? "person" : "people"}</p>
        <p className="mt-1 text-sm text-muted">
          The circle starts when all {circle.size} have joined{circle.orderMode === "random" ? ", then Colo draws who collects first" : ""}.
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-[14px] bg-surface px-3 py-2.5">
        <span className="truncate font-mono text-sm">{link.replace(/^https?:\/\//, "")}</span>
        <button
          className="btn btn-ghost !min-h-[34px] !px-3 text-xs"
          onClick={async () => {
            await navigator.clipboard.writeText(link);
            setCopied(true);
          }}
        >
          <CopyIcon className="size-3.5" /> {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <a className="btn btn-brand" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>Share on WhatsApp</a>
    </div>
  );
}

function Members({ circle }: { circle: CircleView }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl">Members</p>
        <span className="text-sm text-muted">{circle.members.length}/{circle.size}</span>
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {circle.members.map((m) => (
          <li key={m.uid} className="flex items-center gap-3 rounded-[14px] bg-surface px-3 py-2.5">
            <Avatar name={m.username} size={34} />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">@{m.username}{m.uid === circle.creatorUid && <span className="ml-1.5 text-xs font-medium text-muted">· organiser</span>}</p>
              <p className="text-xs text-muted">{m.position ? `Collects in round ${m.position}` : "Waiting for the draw"}</p>
            </div>
            <TrustBadge trust={m.trust} />
          </li>
        ))}
        {Array.from({ length: circle.size - circle.members.length }, (_, i) => (
          <li key={i} className="flex items-center gap-3 rounded-[14px] border border-dashed border-line px-3 py-2.5 text-sm text-muted">
            <span className="size-[34px] rounded-full border-2 border-dashed border-line" /> Open spot
          </li>
        ))}
      </ul>
    </div>
  );
}

function RoundAction({
  circle,
  round,
  meUid,
  byUid,
  checking,
  onCheck,
  message,
}: {
  circle: CircleView;
  round: Round;
  meUid: string;
  byUid: Map<string, Member>;
  checking: boolean;
  onCheck: () => void;
  message: string | null;
}) {
  const collector = round.recipientUid ? byUid.get(round.recipientUid) : undefined;
  const mine = round.paid.find((p) => p.payerUid === meUid);
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (label: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(label);
  };

  if (round.recipientUid === meUid) {
    return (
      <div className="card flex flex-col gap-3 border-brand/40 bg-brand-soft p-6">
        <p className="eyebrow text-brand-deep">Your turn to collect</p>
        <p className="font-display text-3xl">{formatPi(circle.pot)} coming to you</p>
        <p className="text-sm text-muted">Members pay straight into your Pi Wallet by {formatDate(round.due)}. {round.paid.length} of {round.expected} confirmed so far.</p>
        <button className="btn btn-ghost w-fit bg-bg" disabled={checking} onClick={onCheck}>{checking ? "Checking…" : "Check for new payments"}</button>
        {message && <p className="text-sm">{message}</p>}
      </div>
    );
  }

  if (mine) {
    return (
      <div className="card flex flex-col gap-3 p-6">
        <span className="grid size-12 place-items-center rounded-full bg-brand text-white"><CheckIcon className="size-6" /></span>
        <p className="font-display text-2xl">You&apos;ve paid @{collector?.username}</p>
        <p className="text-sm text-muted">
          {mine.onTime ? "On time" : "Paid late"} · confirmed on the Pi blockchain ·{" "}
          <a className="font-semibold text-brand-deep underline-offset-4 hover:underline" href={explorerTx(mine.txid)}>View transaction</a>
        </p>
      </div>
    );
  }

  const memo = `colo ${circle.code} r${round.number}`;
  return (
    <div className="card flex flex-col gap-4 border-clay/50 p-6">
      <div>
        <p className={`eyebrow ${round.overdue ? "text-bad" : "text-clay"}`}>{round.overdue ? "Overdue" : `Due ${formatDate(round.due)}`}</p>
        <p className="mt-1 flex items-center gap-2 font-display text-3xl">
          Pay {formatPi(circle.amount)}
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted">
          to {collector && <Avatar name={collector.username} size={22} />} <b className="text-ink">@{collector?.username}</b>
        </p>
      </div>
      {collector?.wallet ? (
        <div className="flex flex-col divide-y divide-line rounded-[16px] bg-surface text-sm">
          <Copyable label="Send to wallet" shown={shortAddress(collector.wallet)} copied={copied === "wallet"} onCopy={() => copy("wallet", collector.wallet!)} />
          <Copyable label="Amount" shown={formatPi(circle.amount)} copied={copied === "amount"} onCopy={() => copy("amount", String(circle.amount))} />
          <Copyable label="Memo (optional)" shown={memo} copied={copied === "memo"} onCopy={() => copy("memo", memo)} />
        </div>
      ) : (
        <p className="rounded-[12px] bg-clay-soft px-3 py-2 text-sm">@{collector?.username} hasn&apos;t added a wallet yet. Ask them to open Colo.</p>
      )}
      <ol className="flex flex-col gap-1 text-xs text-muted">
        <li>1. Open Pi Wallet and tap Send</li>
        <li>2. Paste the wallet and amount above</li>
        <li>3. Come back here. Colo confirms it on its own</li>
      </ol>
      <button className="btn btn-brand" disabled={checking} onClick={onCheck}>{checking ? "Checking the blockchain…" : "I've paid, check now"}</button>
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}

function Copyable({ label, shown, copied, onCopy }: { label: string; shown: string; copied: boolean; onCopy: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate font-mono font-semibold">{shown}</p>
      </div>
      <button className="btn btn-ghost !min-h-[34px] shrink-0 !px-3 text-xs" onClick={onCopy}>
        <CopyIcon className="size-3.5" /> {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function RoundProgress({ circle, round }: { circle: CircleView; round: Round }) {
  const payers = circle.members.filter((m) => m.uid !== round.recipientUid);
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl">Round {round.number} payments</p>
        <span className="text-sm font-semibold">{round.paid.length}/{round.expected}</span>
      </div>
      <div className="mt-3 h-2 rounded-full bg-line">
        <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${(round.paid.length / round.expected) * 100}%` }} />
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {payers.map((m) => {
          const paid = round.paid.find((p) => p.payerUid === m.uid);
          return (
            <li key={m.uid} className="flex items-center gap-3 rounded-[14px] bg-surface px-3 py-2.5">
              <Avatar name={m.username} size={30} />
              <span className="min-w-0 flex-1 truncate font-semibold">@{m.username}</span>
              {paid ? (
                <a href={explorerTx(paid.txid)} className={`flex shrink-0 items-center gap-1 text-xs font-bold ${paid.onTime ? "text-brand-deep" : "text-clay"}`}>
                  <CheckIcon className="size-4" /> {paid.onTime ? "Paid" : "Paid late"}
                </a>
              ) : (
                <span className={`shrink-0 text-xs font-bold ${round.overdue ? "text-bad" : "text-muted"}`}>{round.overdue ? "Overdue" : "Waiting"}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Schedule({ circle, byUid }: { circle: CircleView; byUid: Map<string, Member> }) {
  return (
    <div className="card p-6">
      <p className="font-display text-xl">Schedule</p>
      <ol className="relative mt-4 flex flex-col gap-1">
        {circle.rounds.map((r, i) => {
          const collector = r.recipientUid ? byUid.get(r.recipientUid) : undefined;
          const current = r.number === circle.currentRound;
          return (
            <li key={r.number} className="relative flex items-center gap-3 py-2">
              {i < circle.rounds.length - 1 && <span className={`absolute left-[15px] top-10 h-[calc(100%-16px)] w-0.5 ${r.complete ? "bg-brand" : "bg-line"}`} />}
              <span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold ${r.complete ? "bg-brand text-white" : current ? "bg-clay text-white ring-4 ring-clay-soft" : "bg-surface text-muted"}`}>
                {r.complete ? <CheckIcon className="size-4" /> : r.number}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">@{collector?.username ?? "…"}</span>
                <span className="text-xs text-muted">{formatDate(r.due)}</span>
              </span>
              <span className={`shrink-0 text-xs font-semibold ${r.complete ? "text-brand-deep" : current ? "text-clay" : "text-muted"}`}>
                {r.complete ? `Collected ${formatPi(circle.pot)}` : current ? `${r.paid.length}/${r.expected} paid` : "Upcoming"}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
