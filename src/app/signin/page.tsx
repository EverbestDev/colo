"use client";

import { useRouter } from "next/navigation";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { useAccount } from "@/components/account";
import { CheckIcon, CopyIcon, Logo, ShieldIcon } from "@/components/ui";
import { PI_SANDBOX } from "@/lib/config";

const noop = () => () => {};
const usePiBrowser = () =>
  useSyncExternalStore(noop, () => PI_SANDBOX || /PiBrowser/i.test(navigator.userAgent), () => true);

export default function SignInPage() {
  return (
    <Suspense>
      <SignIn />
    </Suspense>
  );
}

function SignIn() {
  const { me, status, busy, error, signIn, mockSignIn } = useAccount();
  const router = useRouter();
  const next = useSearchParams().get("next") || "/home";
  const inPi = usePiBrowser();

  useEffect(() => {
    if (status === "ready" && me) router.replace(me.wallet ? next : `/onboarding?next=${encodeURIComponent(next)}`);
  }, [status, me, next, router]);

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <div className="pointer-events-none absolute -right-40 -top-40 size-[480px] rounded-full bg-brand-soft blur-3xl" />
      <div className="wrap relative flex h-16 items-center">
        <Logo />
      </div>
      <main className="wrap relative flex flex-1 items-center justify-center py-10">
        <div className="w-full max-w-[420px]">
          <div className="card p-7 shadow-[0_30px_60px_-35px_rgba(13,20,18,0.35)]">
            <h1 className="font-display text-3xl">Welcome to Colo</h1>
            <p className="mt-2 text-muted">Sign in with your Pi account to start or join a savings circle.</p>

            {inPi ? (
              <>
                <button className="btn btn-ink mt-6 w-full" disabled={busy || status === "loading"} onClick={signIn}>
                  {busy ? "Waiting for Pi…" : "Sign in with Pi"}
                </button>
                <ul className="mt-5 flex flex-col gap-2 text-sm text-muted">
                  <li className="flex items-center gap-2"><CheckIcon className="size-4 text-brand" /> We get your Pi username and wallet address</li>
                  <li className="flex items-center gap-2"><CheckIcon className="size-4 text-brand" /> We never see your passphrase or move your Pi</li>
                </ul>
              </>
            ) : (
              <OpenInPiBrowser />
            )}

            {error && <p className="mt-4 rounded-[12px] bg-bad/10 px-3 py-2 text-sm font-semibold text-bad">{error}</p>}
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-muted">
            <ShieldIcon className="size-4" /> Colo never holds your Pi. Members pay each other directly.
          </p>
          <p className="mt-2 text-center text-xs text-muted">
            By signing in you agree to the <a href="/terms" className="underline">Terms</a> and <a href="/privacy" className="underline">Privacy Policy</a>.
          </p>

          {process.env.NODE_ENV !== "production" && <DevLogin onLogin={mockSignIn} busy={busy} />}
        </div>
      </main>
    </div>
  );
}

function OpenInPiBrowser() {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-6 flex flex-col gap-4">
      <div className="rounded-[16px] bg-clay-soft p-4 text-sm">
        <p className="font-semibold">Open Colo in Pi Browser</p>
        <p className="mt-1 text-muted">Pi sign-in only works inside the Pi Browser app.</p>
      </div>
      <ol className="flex flex-col gap-2 text-sm">
        <li><b>1.</b> Copy this page&apos;s link</li>
        <li><b>2.</b> Open <b>Pi Browser</b> on your phone</li>
        <li><b>3.</b> Paste the link in the address bar</li>
      </ol>
      <button
        className="btn btn-ink w-full"
        onClick={async () => {
          await navigator.clipboard.writeText(window.location.href);
          setCopied(true);
        }}
      >
        <CopyIcon className="size-4" /> {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}

function DevLogin({ onLogin, busy }: { onLogin: (name: string) => void; busy: boolean }) {
  const [name, setName] = useState("");
  return (
    <details className="mt-6 rounded-[14px] border border-dashed border-line p-3 text-sm">
      <summary className="cursor-pointer text-muted">Developer test login</summary>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onLogin(name.trim());
        }}
      >
        <input className="field !min-h-[40px]" placeholder="test username" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn btn-ghost !min-h-[40px]" disabled={busy}>Go</button>
      </form>
    </details>
  );
}
