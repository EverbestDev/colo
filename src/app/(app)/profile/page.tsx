"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccount } from "@/components/account";
import { RequireAuth } from "@/components/require-auth";
import { Avatar, CopyIcon, ProgressRing, ShieldIcon } from "@/components/ui";
import { explorerAccount, PI_NETWORK } from "@/lib/config";
import { shortAddress } from "@/lib/format";

export default function ProfilePage() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}

function Profile() {
  const { me, signOut } = useAccount();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  if (!me) return null;
  const trust = me.trust;
  const score = trust?.score ?? null;

  return (
    <section className="wrap grid max-w-[880px] gap-4 py-6 md:grid-cols-2 md:py-10">
      <div className="card flex flex-col items-center gap-3 p-7 text-center md:col-span-2 md:flex-row md:text-left">
        <Avatar name={me.username} size={72} />
        <div className="flex-1">
          <h1 className="font-display text-3xl">@{me.username}</h1>
          <p className="text-sm text-muted">Pi {PI_NETWORK === "mainnet" ? "Mainnet" : "Testnet"} · Colo member</p>
        </div>
      </div>

      <div className="card flex items-center gap-5 p-6">
        <ProgressRing value={(score ?? 0) / 100} size={92} stroke={9} track="#e3e8e6" color={score === null ? "#e3e8e6" : score >= 90 ? "#0e9f6e" : "#e07a4f"}>
          <span className="font-display text-xl">{score === null ? "New" : `${score}%`}</span>
        </ProgressRing>
        <div>
          <p className="font-display text-lg">On-time score</p>
          <p className="text-sm text-muted">
            {trust && trust.due > 0 ? `${trust.onTime} of ${trust.due} payments made on time.` : "Builds up as you pay in your circles."} Other members see this before
            saving with you.
          </p>
        </div>
      </div>

      <div className="card flex flex-col gap-3 p-6">
        <p className="font-display text-lg">Pi wallet</p>
        <div className="flex items-center justify-between gap-3 rounded-[14px] bg-surface px-3 py-2.5">
          <span className="truncate font-mono text-sm font-semibold" title={me.wallet ?? ""}>{me.wallet ? shortAddress(me.wallet) : "Not added"}</span>
          {me.wallet && (
            <button
              className="btn btn-ghost !min-h-[34px] !px-3 text-xs"
              onClick={async () => {
                await navigator.clipboard.writeText(me.wallet!);
                setCopied(true);
              }}
            >
              <CopyIcon className="size-3.5" /> {copied ? "Copied" : "Copy"}
            </button>
          )}
        </div>
        {me.wallet && (
          <a href={explorerAccount(me.wallet)} className="text-sm font-semibold text-brand-deep underline-offset-4 hover:underline">
            View on the Pi block explorer
          </a>
        )}
      </div>

      <div className="card flex gap-4 p-6 md:col-span-2">
        <span className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-brand-soft text-brand-deep"><ShieldIcon className="size-5" /></span>
        <div className="text-sm">
          <p className="font-semibold">Colo never holds your Pi</p>
          <p className="text-muted">You always pay from your own Pi Wallet, straight to the member collecting that round.</p>
        </div>
      </div>

      <button
        className="btn btn-ghost text-bad md:col-span-2"
        onClick={async () => {
          await signOut();
          router.replace("/");
        }}
      >
        Sign out
      </button>
    </section>
  );
}
