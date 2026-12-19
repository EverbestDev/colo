"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CircleView } from "@/lib/circles";
import { send, useAccount } from "@/components/account";
import { SignIn } from "@/components/sign-in";
import { WalletForm } from "@/components/wallet-form";
import { StatusPill } from "@/components/status-pill";
import { formatDate, formatPi, frequencyLabel } from "@/lib/format";

export default function Home() {
  const { me, status } = useAccount();
  if (status === "loading") return <div className="wrap py-16"><div className="h-64 animate-pulse rounded-[20px] bg-surface" /></div>;
  return me ? <MyCircles /> : <Landing />;
}

function Landing() {
  return (
    <>
      <section className="wrap grid gap-10 py-12 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-20">
        <div>
          <p className="mb-3 inline-flex rounded-full bg-brand-soft px-3 py-1 text-xs font-bold text-brand-deep">Ajo · Esusu · Savings circles</p>
          <h1 className="font-display text-[clamp(40px,7vw,64px)] leading-[1.02]">
            Save together.
            <br />
            <span className="text-clay">Nobody holds the pot.</span>
          </h1>
          <p className="mt-4 max-w-[34rem] text-lg text-muted">
            Start an ajo with your people and take turns collecting the pot in Pi. Members pay each other directly, and Colo checks every
            payment on the Pi blockchain. Not even Colo can run away with the money.
          </p>
          <div className="mt-8 max-w-[22rem]">
            <SignIn cta="Start with Pi" />
          </div>
        </div>
        <ExampleCircle />
      </section>

      <section className="border-t border-line bg-surface py-14">
        <div className="wrap grid gap-4 md:grid-cols-3">
          {[
            ["1", "Start a circle", "Pick the amount, how often, and how many people. Share the invite link on WhatsApp."],
            ["2", "Pay each other", "Each round, everyone sends their share straight to that round's collector in Pi Wallet."],
            ["3", "Colo checks the chain", "Payments are confirmed on the Pi blockchain. Everyone earns an on-time score others can see."],
          ].map(([n, title, text]) => (
            <div key={n} className="card p-6">
              <span className="grid size-9 place-items-center rounded-[12px] bg-ink font-display text-white">{n}</span>
              <p className="mt-4 font-display text-xl">{title}</p>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function ExampleCircle() {
  const people = [
    ["Tunde", "Collected", "bg-brand text-white"],
    ["Amaka", "Collecting now", "bg-clay text-white"],
    ["You", "Week 3", "bg-surface text-ink"],
    ["Bisi", "Week 4", "bg-surface text-ink"],
  ];
  return (
    <div className="card p-6 shadow-[0_24px_60px_-30px_rgba(13,20,18,0.35)]">
      <div className="flex items-center justify-between">
        <p className="font-display text-xl">Office ajo</p>
        <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-bold text-brand-deep">Round 2 of 4</span>
      </div>
      <p className="text-sm text-muted">10 Pi each · weekly · pot 30 Pi</p>
      <ul className="mt-5 flex flex-col gap-2">
        {people.map(([name, state, tone]) => (
          <li key={name} className="flex items-center justify-between rounded-[14px] bg-surface px-3 py-2.5">
            <span className="font-semibold">{name}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone}`}>{state}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 flex items-center gap-2 text-xs text-muted">
        <span className="size-2 rounded-full bg-brand" /> 2 of 3 payments to Amaka confirmed on-chain
      </p>
    </div>
  );
}

function MyCircles() {
  const { me } = useAccount();
  const [circles, setCircles] = useState<CircleView[] | null>(null);

  useEffect(() => {
    let active = true;
    send("/api/circles", "GET")
      .then((d) => active && setCircles(d.circles))
      .catch(() => active && setCircles([]));
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="wrap flex flex-col gap-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Welcome, @{me?.username}</p>
          <h1 className="font-display text-4xl">Your circles</h1>
        </div>
        <Link href="/new" className="btn btn-brand">Start a circle</Link>
      </div>

      {!me?.wallet && <WalletForm />}

      {circles === null && <div className="h-40 animate-pulse rounded-[20px] bg-surface" />}
      {circles?.length === 0 && (
        <div className="card p-8 text-center">
          <p className="font-display text-2xl">No circles yet</p>
          <p className="mt-1 text-muted">Start one, or open an invite link a friend sent you.</p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {circles?.map((c) => {
          const round = c.rounds.find((r) => r.number === c.currentRound);
          const collector = c.members.find((m) => m.uid === round?.recipientUid);
          return (
            <Link key={c.code} href={`/c/${c.code}`} className="card flex flex-col gap-3 p-5 transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate font-display text-xl">{c.name}</p>
                <StatusPill circle={c} />
              </div>
              <p className="text-sm text-muted">
                {formatPi(c.amount)} each · {frequencyLabel(c.periodDays).toLowerCase()} · pot {formatPi(c.pot)}
              </p>
              {c.status === "forming" && <p className="text-sm">{c.members.length} of {c.size} joined · waiting for members</p>}
              {round && (
                <p className="text-sm">
                  Round {round.number}: @{collector?.username} collects · due {formatDate(round.due)} · {round.paid.length}/{round.expected} paid
                </p>
              )}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
