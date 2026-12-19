"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { send, useAccount } from "@/components/account";
import { SignIn } from "@/components/sign-in";
import { WalletForm } from "@/components/wallet-form";
import { CIRCLE_FEE, PI_LABEL } from "@/lib/config";
import { formatPi } from "@/lib/format";
import { payCircleFee } from "@/lib/pi-client";

const FREQUENCIES = [
  [7, "Weekly"],
  [14, "Every 2 weeks"],
  [30, "Monthly"],
] as const;

function defaultDue() {
  const d = new Date(Date.now() + 7 * 86_400_000);
  d.setHours(18, 0, 0, 0);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export default function NewCircle() {
  const { me, status } = useAccount();
  const router = useRouter();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("5");
  const [size, setSize] = useState(5);
  const [periodDays, setPeriodDays] = useState<number>(7);
  const [firstDue, setFirstDue] = useState(defaultDue);
  const [orderMode, setOrderMode] = useState<"join" | "random">("random");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (status === "loading") return null;
  if (!me) {
    return (
      <section className="wrap max-w-[480px] py-12">
        <h1 className="mb-6 font-display text-4xl">Start a circle</h1>
        <SignIn />
      </section>
    );
  }

  const pot = Number(amount) * (size - 1);
  const isMock = me.uid.startsWith("mock-");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      let paymentId: string | undefined;
      if (CIRCLE_FEE > 0 && !isMock) {
        setBusy("Confirm the fee in Pi…");
        paymentId = await payCircleFee();
      }
      setBusy("Creating your circle…");
      const { code } = await send("/api/circles", "POST", {
        name,
        amount: Number(amount),
        size,
        periodDays,
        firstDue: new Date(firstDue).toISOString(),
        orderMode,
        paymentId,
      });
      router.push(`/c/${code}?new=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(null);
    }
  }

  return (
    <section className="wrap grid max-w-[920px] gap-8 py-10 md:grid-cols-[1fr_300px]">
      <div className="flex flex-col gap-5">
        <h1 className="font-display text-4xl">Start a circle</h1>
        {!me.wallet ? (
          <WalletForm />
        ) : (
          <form onSubmit={submit} className="card flex flex-col gap-5 p-5 sm:p-6">
            <Field label="Circle name">
              <input className="field" required maxLength={40} placeholder="Office ajo" value={name} onChange={(e) => setName(e.target.value)} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={`Each person pays (${PI_LABEL})`}>
                <input className="field" required inputMode="decimal" pattern="\d+(\.\d{1,7})?" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </Field>
              <Field label="People in the circle">
                <select className="field" value={size} onChange={(e) => setSize(Number(e.target.value))}>
                  {Array.from({ length: 10 }, (_, i) => i + 3).map((n) => (
                    <option key={n} value={n}>{n} people</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="How often">
              <div className="grid grid-cols-3 gap-2">
                {FREQUENCIES.map(([days, label]) => (
                  <button
                    key={days}
                    type="button"
                    aria-pressed={periodDays === days}
                    onClick={() => setPeriodDays(days)}
                    className={`btn !min-h-[44px] !px-2 text-sm ${periodDays === days ? "btn-ink" : "btn-ghost"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="First payment due">
              <input className="field" type="datetime-local" required value={firstDue} onChange={(e) => setFirstDue(e.target.value)} />
            </Field>
            <Field label="Who collects first">
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["random", "Random draw"],
                    ["join", "Order they join"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={orderMode === mode}
                    onClick={() => setOrderMode(mode)}
                    className={`btn !min-h-[44px] !px-2 text-sm ${orderMode === mode ? "btn-ink" : "btn-ghost"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>
            <button className="btn btn-brand" disabled={!!busy}>
              {busy ?? (CIRCLE_FEE > 0 && !isMock ? `Start circle · ${formatPi(CIRCLE_FEE)} fee` : "Start circle")}
            </button>
            {error && <p className="rounded-[12px] bg-bad/10 px-3 py-2 text-sm font-semibold text-bad">{error}</p>}
          </form>
        )}
      </div>

      <aside className="card h-fit bg-surface p-5 text-sm md:mt-[60px]">
        <p className="font-display text-lg">How this circle works</p>
        <ul className="mt-3 flex flex-col gap-2 text-muted">
          <li>• {size} people each pay <b className="text-ink">{formatPi(Number(amount) || 0)}</b> every round.</li>
          <li>• Each round one person collects <b className="text-ink">{formatPi(pot || 0)}</b>.</li>
          <li>• {size} rounds, so everyone collects once.</li>
          <li>• You pay the collector directly in Pi Wallet. Colo never holds the money.</li>
          <li>• The circle starts when all {size} people have joined.</li>
        </ul>
      </aside>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      {children}
    </label>
  );
}
