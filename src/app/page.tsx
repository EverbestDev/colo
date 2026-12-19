"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAccount } from "@/components/account";
import { ArrowIcon, Avatar, ChainIcon, CheckIcon, Logo, ProgressRing, ShieldIcon, UsersIcon } from "@/components/ui";

export default function Landing() {
  const { status } = useAccount();
  const router = useRouter();

  useEffect(() => {
    if (status === "ready") router.replace("/home");
  }, [status, router]);

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line/70 bg-bg/85 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <Logo />
          <nav className="flex items-center gap-1 text-sm font-semibold">
            <a href="#how" className="hidden rounded-[10px] px-3 py-2 text-muted hover:text-ink md:inline-flex">How it works</a>
            <a href="#safety" className="hidden rounded-[10px] px-3 py-2 text-muted hover:text-ink md:inline-flex">Why it&apos;s safe</a>
            <a href="#faq" className="hidden rounded-[10px] px-3 py-2 text-muted hover:text-ink md:inline-flex">FAQ</a>
            <Link href="/signin" className="btn btn-ink ml-2 !min-h-[40px] text-sm">Sign in</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-40 -top-40 size-[520px] rounded-full bg-brand-soft blur-3xl" />
          <div className="pointer-events-none absolute -left-32 top-64 size-[360px] rounded-full bg-clay-soft blur-3xl" />
          <div className="wrap relative grid items-center gap-12 py-12 md:py-20 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-bg px-3 py-1.5 text-xs font-semibold text-muted">
                <span className="size-2 rounded-full bg-brand" /> Ajo · Esusu · Savings circles on Pi
              </span>
              <h1 className="mt-5 font-display text-[clamp(40px,6.2vw,64px)] leading-[1.02]">
                Save together.
                <br />
                <span className="text-brand">Nobody</span> holds the pot.
              </h1>
              <p className="mt-5 max-w-[33rem] text-[17px] leading-relaxed text-muted">
                Run your ajo with friends, family or colleagues and take turns collecting the pot in Pi. Members pay each other
                directly, and Colo confirms every payment on the Pi blockchain.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/signin?next=/new" className="btn btn-brand">
                  Start a circle <ArrowIcon className="size-4" />
                </Link>
                <Link href="/signin" className="btn btn-ghost">I have an invite</Link>
              </div>
              <ul className="mt-8 grid gap-2 text-sm text-muted sm:grid-cols-3">
                {["No collector holding cash", "Every payment on-chain", "Free to join"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <CheckIcon className="size-4 text-brand" /> {t}
                  </li>
                ))}
              </ul>
            </div>
            <PhoneMockup />
          </div>
        </section>

        <section id="how" className="border-y border-line bg-surface py-16 md:py-24">
          <div className="wrap">
            <p className="eyebrow text-brand-deep">How it works</p>
            <h2 className="mt-2 max-w-[30rem] font-display text-[clamp(30px,4.5vw,46px)] leading-tight">The ajo you know, without the trust problem</h2>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              <Step n="1" title="Start a circle" text="Choose the amount, how often, and how many people. Share the invite on WhatsApp or Pi chat.">
                <div className="flex items-center justify-between rounded-[14px] bg-surface p-3 text-sm">
                  <span className="font-semibold">Office ajo</span>
                  <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-bold text-brand-deep">5 Pi · weekly</span>
                </div>
              </Step>
              <Step n="2" title="Pay each other" text="Each round, everyone sends their share straight to that round's collector, wallet to wallet.">
                <div className="flex items-center justify-between rounded-[14px] bg-surface p-3 text-sm">
                  <span className="flex items-center gap-2"><Avatar name="Ada" size={26} /> Ada</span>
                  <ArrowIcon className="size-4 text-muted" />
                  <span className="flex items-center gap-2"><Avatar name="Tunde" size={26} /> Tunde</span>
                </div>
              </Step>
              <Step n="3" title="Colo checks the chain" text="Payments are confirmed on the Pi blockchain, and everyone builds a public on-time score.">
                <div className="flex items-center justify-between rounded-[14px] bg-surface p-3 text-sm">
                  <span className="font-semibold">5 Pi from Ada</span>
                  <span className="flex items-center gap-1 text-xs font-bold text-brand-deep"><CheckIcon className="size-4" /> Confirmed</span>
                </div>
              </Step>
            </div>
          </div>
        </section>

        <section id="safety" className="py-16 md:py-24">
          <div className="wrap grid items-center gap-10 md:grid-cols-2">
            <div>
              <p className="eyebrow text-clay">Why it&apos;s safe</p>
              <h2 className="mt-2 font-display text-[clamp(30px,4.5vw,46px)] leading-tight">The collector can&apos;t disappear. Neither can we.</h2>
              <p className="mt-4 text-muted">
                In a normal ajo, one person holds everybody&apos;s money and the group hopes for the best. Colo never touches the pot: the
                Pi moves straight from member to member, and every transfer is public on the blockchain.
              </p>
            </div>
            <div className="grid gap-3">
              <Feature Icon={ShieldIcon} title="No middleman holds the money" text="Payments go wallet to wallet. There is no Colo account for the pot to sit in." />
              <Feature Icon={ChainIcon} title="Proof on the Pi blockchain" text="Colo reads each transfer from the chain. No screenshots, no “I've sent it”." />
              <Feature Icon={UsersIcon} title="Know who you're saving with" text="Every member's on-time score follows them across circles, so reliable savers stand out." />
            </div>
          </div>
        </section>

        <section id="faq" className="border-t border-line bg-surface py-16 md:py-24">
          <div className="wrap max-w-[760px]">
            <p className="eyebrow text-brand-deep">FAQ</p>
            <h2 className="mt-2 font-display text-[clamp(30px,4.5vw,46px)] leading-tight">Questions people ask</h2>
            <div className="mt-8 flex flex-col gap-3">
              {FAQ.map(([q, a]) => (
                <details key={q} className="card group p-5 open:shadow-sm">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                    {q}
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-surface text-lg transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="wrap">
            <div className="card-dark flex flex-col items-start gap-6 p-8 md:flex-row md:items-center md:justify-between md:p-12">
              <div>
                <h2 className="font-display text-[clamp(28px,4vw,40px)] leading-tight">Start your circle in a minute</h2>
                <p className="mt-2 text-white/70">Sign in with Pi, set the amount, share the link.</p>
              </div>
              <Link href="/signin?next=/new" className="btn bg-white text-ink">
                Start a circle <ArrowIcon className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8 text-xs text-muted">
        <div className="wrap flex flex-col gap-2 sm:flex-row sm:justify-between">
          <span>This app works on the Pi Network. Colo is independent and not made by Pi Network.</span>
          <span className="flex gap-4"><a href="/privacy" className="hover:text-ink">Privacy</a><a href="/terms" className="hover:text-ink">Terms</a><span>Colo never holds your Pi.</span></span>
        </div>
      </footer>
    </>
  );
}

const FAQ: [string, string][] = [
  ["What is an ajo or esusu?", "A group saving tradition: everyone puts in the same amount on a schedule, and each round one member collects the whole pot. After everyone has collected once, the circle is complete."],
  ["Does Colo hold my Pi?", "No. You send your share directly to that round's collector from your own Pi Wallet. Colo only reads the Pi blockchain to confirm it arrived."],
  ["What if someone doesn't pay?", "Everyone sees who has paid and who is late, and late or missed payments lower that member's on-time score, which other circles can see before letting them join."],
  ["How is the order decided?", "When you start a circle you choose: a random draw once everyone has joined, or the order people joined."],
  ["What does it cost?", "Joining is free. Starting a circle costs a small one-time Pi fee that keeps Colo running."],
];

function Step({ n, title, text, children }: { n: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <div className="card flex flex-col gap-4 p-6">
      <span className="grid size-9 place-items-center rounded-[12px] bg-ink font-display text-white">{n}</span>
      <div>
        <p className="font-display text-xl">{title}</p>
        <p className="mt-1 text-sm text-muted">{text}</p>
      </div>
      <div className="mt-auto">{children}</div>
    </div>
  );
}

function Feature({ Icon, title, text }: { Icon: (p: { className?: string }) => React.ReactNode; title: string; text: string }) {
  return (
    <div className="card flex gap-4 p-5">
      <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-brand-soft text-brand-deep">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5 text-sm text-muted">{text}</p>
      </div>
    </div>
  );
}

function PhoneMockup() {
  const members: [string, string, string][] = [
    ["Tunde", "Collected", "text-brand-deep"],
    ["Amaka", "Paid ✓", "text-brand-deep"],
    ["Bisi", "Paid ✓", "text-brand-deep"],
    ["You", "Due Fri", "text-clay"],
  ];
  return (
    <div className="relative mx-auto w-full max-w-[340px]">
      <div className="rounded-[44px] border-[10px] border-ink bg-bg p-4 shadow-[0_40px_80px_-30px_rgba(13,20,18,0.45)]">
        <div className="mx-auto mb-4 h-1.5 w-20 rounded-full bg-line" />
        <div className="card-dark p-5">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-white/60">Office ajo · Round 2 of 5</p>
              <p className="mt-1 font-display text-3xl">20 Pi</p>
              <p className="text-xs text-white/60">Amaka collects on Fri</p>
            </div>
            <ProgressRing value={0.75} size={62}>
              <span className="text-sm font-bold">3/4</span>
            </ProgressRing>
          </div>
        </div>
        <div className="mt-4 rounded-[18px] border border-clay/40 bg-clay-soft p-4">
          <p className="text-xs font-bold text-clay">Your turn to pay</p>
          <p className="font-display text-lg">5 Pi to @amaka</p>
          <span className="btn btn-brand mt-3 !min-h-[40px] w-full text-sm">I&apos;ve paid, check now</span>
        </div>
        <ul className="mt-4 flex flex-col gap-2">
          {members.map(([name, state, tone]) => (
            <li key={name} className="flex items-center justify-between rounded-[14px] bg-surface px-3 py-2 text-sm">
              <span className="flex items-center gap-2 font-semibold"><Avatar name={name} size={26} /> {name}</span>
              <span className={`text-xs font-bold ${tone}`}>{state}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute -left-6 bottom-16 hidden rounded-[16px] border border-line bg-bg px-4 py-3 text-sm shadow-lg sm:block">
        <p className="flex items-center gap-2 font-semibold"><CheckIcon className="size-4 text-brand" /> Confirmed on-chain</p>
        <p className="text-xs text-muted">5 Pi · Bisi → Amaka</p>
      </div>
    </div>
  );
}
