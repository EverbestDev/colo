"use client";

import Link from "next/link";
import { use, useCallback, useEffect, useState } from "react";
import type { CircleView, Member, Round } from "@/lib/circles";
import { send, useAccount } from "@/components/account";
import { SignIn } from "@/components/sign-in";
import { StatusPill } from "@/components/status-pill";
import { TrustBadge } from "@/components/trust-badge";
import { WalletForm } from "@/components/wallet-form";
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
        if (manual) setMessage(found ? `Confirmed ${found} new payment${found > 1 ? "s" : ""} on the Pi blockchain.` : "No new payment found yet. Pi transfers can take a few seconds.");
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

  const active = circle?.status === "active";
  useEffect(() => {
    if (!active || !isMember) return;
    const timer = setInterval(() => document.visibilityState === "visible" && verify(), POLL_MS);
    return () => clearInterval(timer);
  }, [active, isMember, verify]);

  if (missing) {
    return (
      <section className="wrap max-w-[480px] py-16 text-center">
        <h1 className="font-display text-3xl">Circle not found</h1>
        <p className="mt-2 text-muted">Check the invite link, or ask the person who sent it.</p>
        <Link href="/" className="btn btn-ink mt-6">Go home</Link>
      </section>
    );
  }
  if (!circle || status === "loading") return <div className="wrap py-10"><div className="h-72 animate-pulse rounded-[20px] bg-surface" /></div>;

  const round = circle.rounds.find((r) => r.number === circle.currentRound) ?? null;
  const byUid = new Map(circle.members.map((m) => [m.uid, m]));

  return (
    <section className="wrap flex flex-col gap-6 py-8">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-[clamp(30px,5vw,44px)] leading-tight">{circle.name}</h1>
          <StatusPill circle={circle} />
        </div>
        <p className="text-muted">
          {formatPi(circle.amount)} each · {frequencyLabel(circle.periodDays).toLowerCase()} · {circle.size} people · pot{" "}
          <b className="text-ink">{formatPi(circle.pot)}</b>
        </p>
      </div>

      {me && isMember && !me.wallet && <WalletForm />}

      {circle.status === "forming" && <Forming circle={circle} isMember={isMember} onJoined={load} />}

      {round && isMember && me && (
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <RoundAction circle={circle} round={round} meUid={me.uid} byUid={byUid} checking={checking} onCheck={() => verify(true)} message={message} />
          <RoundProgress circle={circle} round={round} byUid={byUid} />
        </div>
      )}

      {circle.status === "done" && (
        <div className="card bg-brand-soft p-6">
          <p className="font-display text-2xl">Circle complete 🎉</p>
          <p className="text-muted">Everyone has collected the pot once. Start a new round with the same people any time.</p>
        </div>
      )}

      {circle.status !== "forming" && <Schedule circle={circle} byUid={byUid} />}
    </section>
  );
}

function Forming({ circle, isMember, onJoined }: { circle: CircleView; isMember: boolean; onJoined: () => void }) {
  const { me } = useAccount();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const link = typeof window === "undefined" ? "" : `${window.location.origin}/c/${circle.code}`;
  const share = `Join my savings circle "${circle.name}" on Colo: ${formatPi(circle.amount)} each, ${frequencyLabel(circle.periodDays).toLowerCase()}. Nobody holds the pot. ${link}`;
  const open = circle.size - circle.members.length;

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
      <div className="card flex flex-col gap-4 p-5">
        <div>
          <p className="font-display text-xl">{open} {open === 1 ? "spot" : "spots"} left</p>
          <p className="text-sm text-muted">The circle starts as soon as {circle.size} people have joined{circle.orderMode === "random" ? ", then Colo draws the order" : ""}.</p>
        </div>
        {isMember ? (
          <div className="flex flex-wrap gap-2">
            <a className="btn btn-brand" href={`https://wa.me/?text=${encodeURIComponent(share)}`}>Invite on WhatsApp</a>
            <button
              className="btn btn-ghost"
              onClick={async () => {
                await navigator.clipboard.writeText(link);
                setCopied(true);
              }}
            >
              {copied ? "Link copied" : "Copy invite link"}
            </button>
          </div>
        ) : me ? (
          <button
            className="btn btn-brand"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              setError(null);
              try {
                await send(`/api/circles/${circle.code}`, "POST", { action: "join" });
                onJoined();
              } catch (err) {
                setError(err instanceof Error ? err.message : String(err));
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy ? "Joining…" : "Join this circle"}
          </button>
        ) : (
          <SignIn cta="Sign in with Pi to join" />
        )}
        {error && <p className="text-sm font-semibold text-bad">{error}</p>}
      </div>
      <MemberList members={circle.members} size={circle.size} />
    </div>
  );
}

function MemberList({ members, size }: { members: Member[]; size: number }) {
  return (
    <div className="card p-5">
      <p className="font-display text-lg">Members</p>
      <ul className="mt-3 flex flex-col gap-2">
        {members.map((m) => (
          <li key={m.uid} className="flex items-center justify-between gap-2 rounded-[12px] bg-surface px-3 py-2">
            <span className="truncate font-semibold">@{m.username}</span>
            <TrustBadge trust={m.trust} />
          </li>
        ))}
        {Array.from({ length: size - members.length }, (_, i) => (
          <li key={i} className="rounded-[12px] border border-dashed border-line px-3 py-2 text-sm text-muted">Open spot</li>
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
      <div className="card flex flex-col gap-2 bg-brand-soft p-5">
        <p className="text-sm font-bold text-brand-deep">Round {round.number} · your turn</p>
        <p className="font-display text-3xl">You collect {formatPi(circle.pot)}</p>
        <p className="text-sm text-muted">
          Members pay straight into your Pi wallet by {formatDate(round.due)}. {round.paid.length} of {round.expected} confirmed so far.
        </p>
        <button className="btn btn-ghost mt-2 w-fit" disabled={checking} onClick={onCheck}>{checking ? "Checking…" : "Check for payments"}</button>
        {message && <p className="text-sm">{message}</p>}
      </div>
    );
  }

  if (mine) {
    return (
      <div className="card flex flex-col gap-2 p-5">
        <p className="text-sm font-bold text-brand-deep">Round {round.number} · paid ✓</p>
        <p className="font-display text-2xl">You paid @{collector?.username}</p>
        <p className="text-sm text-muted">
          {mine.onTime ? "On time" : "Late"} · confirmed on the Pi blockchain ·{" "}
          <a className="underline" href={explorerTx(mine.txid)}>view transaction</a>
        </p>
      </div>
    );
  }

  const memo = `colo ${circle.code} r${round.number}`;
  return (
    <div className="card flex flex-col gap-4 border-clay/50 p-5">
      <div>
        <p className="text-sm font-bold text-clay">Round {round.number} · due {formatDate(round.due)}</p>
        <p className="font-display text-3xl">
          Pay {formatPi(circle.amount)} to @{collector?.username}
        </p>
        <p className="text-sm text-muted">Send it from Pi Wallet. Colo spots it on the Pi blockchain automatically.</p>
      </div>
      {collector?.wallet ? (
        <div className="flex flex-col gap-2 rounded-[14px] bg-surface p-3 text-sm">
          <Copyable label="Their wallet" value={collector.wallet} shown={shortAddress(collector.wallet)} copied={copied === "wallet"} onCopy={() => copy("wallet", collector.wallet!)} />
          <Copyable label="Amount" value={String(circle.amount)} shown={formatPi(circle.amount)} copied={copied === "amount"} onCopy={() => copy("amount", String(circle.amount))} />
          <Copyable label="Memo (optional)" value={memo} shown={memo} copied={copied === "memo"} onCopy={() => copy("memo", memo)} />
        </div>
      ) : (
        <p className="rounded-[12px] bg-clay-soft px-3 py-2 text-sm">@{collector?.username} hasn&apos;t added a wallet yet. Ask them to open this circle.</p>
      )}
      <button className="btn btn-brand" disabled={checking} onClick={onCheck}>{checking ? "Checking the blockchain…" : "I've paid, check now"}</button>
      {message && <p className="text-sm">{message}</p>}
    </div>
  );
}

function Copyable({ label, value, shown, copied, onCopy }: { label: string; value: string; shown: string; copied: boolean; onCopy: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p className="truncate font-mono font-semibold" title={value}>{shown}</p>
      </div>
      <button className="btn btn-ghost !min-h-[36px] !px-3 text-xs" onClick={onCopy}>{copied ? "Copied" : "Copy"}</button>
    </div>
  );
}

function RoundProgress({ circle, round, byUid }: { circle: CircleView; round: Round; byUid: Map<string, Member> }) {
  const payers = circle.members.filter((m) => m.uid !== round.recipientUid);
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="font-display text-lg">Round {round.number} payments</p>
        <span className="text-sm font-semibold">{round.paid.length}/{round.expected}</span>
      </div>
      <div className="mt-3 h-2 rounded-full bg-line">
        <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${(round.paid.length / round.expected) * 100}%` }} />
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {payers.map((m) => {
          const paid = round.paid.find((p) => p.payerUid === m.uid);
          const late = !paid && round.overdue;
          return (
            <li key={m.uid} className="flex items-center justify-between gap-2 rounded-[12px] bg-surface px-3 py-2">
              <span className="flex min-w-0 items-center gap-2">
                <span className="truncate font-semibold">@{byUid.get(m.uid)?.username}</span>
                <TrustBadge trust={m.trust} />
              </span>
              {paid ? (
                <a href={explorerTx(paid.txid)} className={`shrink-0 text-xs font-bold ${paid.onTime ? "text-brand-deep" : "text-clay"}`}>
                  {paid.onTime ? "Paid ✓" : "Paid late"}
                </a>
              ) : (
                <span className={`shrink-0 text-xs font-bold ${late ? "text-bad" : "text-muted"}`}>{late ? "Overdue" : "Waiting"}</span>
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
    <div className="card p-5">
      <p className="font-display text-lg">Schedule</p>
      <ol className="mt-3 divide-y divide-line">
        {circle.rounds.map((r) => {
          const collector = r.recipientUid ? byUid.get(r.recipientUid) : undefined;
          const now = r.number === circle.currentRound;
          return (
            <li key={r.number} className="flex items-center justify-between gap-3 py-3">
              <span className="flex min-w-0 items-center gap-3">
                <span className={`grid size-8 shrink-0 place-items-center rounded-[10px] text-sm font-bold ${r.complete ? "bg-brand text-white" : now ? "bg-clay text-white" : "bg-surface"}`}>
                  {r.number}
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">@{collector?.username ?? "…"}</span>
                  <span className="text-xs text-muted">Due {formatDate(r.due)}</span>
                </span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-muted">
                {r.complete ? `Collected ${formatPi(circle.pot)}` : now ? `${r.paid.length}/${r.expected} paid` : "Upcoming"}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
