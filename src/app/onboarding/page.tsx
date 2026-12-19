"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useAccount } from "@/components/account";
import { Avatar, CheckIcon, Logo } from "@/components/ui";

export default function OnboardingPage() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}

function Onboarding() {
  const { me, status, saveWallet } = useAccount();
  const router = useRouter();
  const next = useSearchParams().get("next") || "/home";
  const [wallet, setWallet] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "signed-out") router.replace("/signin");
    if (status === "ready" && me?.wallet) router.replace(next);
  }, [status, me?.wallet, next, router]);

  if (!me) return null;

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="wrap flex h-16 items-center"><Logo /></div>
      <main className="wrap flex flex-1 items-start justify-center py-8 md:items-center">
        <div className="w-full max-w-[460px]">
          <ol className="mb-6 flex items-center gap-2 text-xs font-semibold">
            <li className="flex items-center gap-1.5 text-brand-deep"><span className="grid size-6 place-items-center rounded-full bg-brand text-white"><CheckIcon className="size-3.5" /></span>Signed in</li>
            <li className="h-px flex-1 bg-line" />
            <li className="flex items-center gap-1.5"><span className="grid size-6 place-items-center rounded-full bg-ink text-white">2</span>Your wallet</li>
            <li className="h-px flex-1 bg-line" />
            <li className="flex items-center gap-1.5 text-muted"><span className="grid size-6 place-items-center rounded-full bg-surface">3</span>Start saving</li>
          </ol>

          <div className="card p-7">
            <div className="flex items-center gap-3">
              <Avatar name={me.username} size={44} />
              <div>
                <p className="text-sm text-muted">Hi @{me.username}</p>
                <h1 className="font-display text-2xl">Add your Pi wallet</h1>
              </div>
            </div>
            <p className="mt-4 text-sm text-muted">
              When it&apos;s your turn, members pay you here. Colo also uses it to confirm the payments you make.
            </p>

            <div className="mt-5 rounded-[16px] bg-surface p-4 text-sm">
              <p className="font-semibold">Where to find it</p>
              <ol className="mt-2 flex flex-col gap-1.5 text-muted">
                <li>1. Open <b className="text-ink">Pi Wallet</b> in Pi Browser</li>
                <li>2. Tap <b className="text-ink">Receive</b></li>
                <li>3. Copy the address that starts with <b className="text-ink">G</b></li>
              </ol>
            </div>

            <form
              className="mt-5 flex flex-col gap-3"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError(null);
                try {
                  await saveWallet(wallet);
                } catch (err) {
                  setError(err instanceof Error ? err.message : String(err));
                  setBusy(false);
                }
              }}
            >
              <input
                className="field font-mono text-sm"
                placeholder="G…"
                value={wallet}
                onChange={(e) => setWallet(e.target.value.trim())}
                spellCheck={false}
                autoCapitalize="characters"
              />
              <button className="btn btn-brand" disabled={busy || wallet.length < 56}>{busy ? "Checking on the Pi blockchain…" : "Continue"}</button>
              {error && <p className="rounded-[12px] bg-bad/10 px-3 py-2 text-sm font-semibold text-bad">{error}</p>}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
