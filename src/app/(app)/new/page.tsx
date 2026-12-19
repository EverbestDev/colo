"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { send, useAccount } from "@/components/account";
import { RequireAuth } from "@/components/require-auth";
import { Avatar, ShieldIcon } from "@/components/ui";
import { CIRCLE_FEE, PI_LABEL } from "@/lib/config";
import { formatDate, formatPi, frequencyLabel } from "@/lib/format";
import { payCircleFee } from "@/lib/pi-client";

const FREQUENCIES = [7, 14, 30] as const;
const QUICK_AMOUNTS = [1, 5, 10, 20];

function defaultDue() {
  const d = new Date(Date.now() + 7 * 86_400_000);
  d.setHours(18, 0, 0, 0);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export default function NewCirclePage() {
  return (
    <RequireAuth>
      <NewCircle />
    </RequireAuth>
  );
}

function NewCircle() {
  const { me } = useAccount();
  const router = useRouter();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("5");
  const [size, setSize] = useState(5);
  const [periodDays, setPeriodDays] = useState<number>(7);
  const [firstDue, setFirstDue] = useState(defaultDue);
  const [orderMode, setOrderMode] = useState<"random" | "join">("random");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!me) return null;

  const value = Number(amount) || 0;
  const pot = value * (size - 1);
  const charges = CIRCLE_FEE > 0 && !me.uid.startsWith("mock-");
  const dueIso = firstDue ? new Date(firstDue).toISOString() : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      let paymentId: string | undefined;
      if (charges) {
        setBusy("Confirm the fee in Pi…");
        paymentId = await payCircleFee();
      }
      setBusy("Creating your circle…");
      const { code } = await send("/api/circles", "POST", {
        name,
        amount: value,
        size,
        periodDays,
        firstDue: new Date(firstDue).toISOString(),
        orderMode,
        paymentId,
      });
      router.push(`/c/${code}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setBusy(null);
    }
  }

  return (
    <section className="wrap grid max-w-[1000px] gap-6 py-6 md:py-10 lg:grid-cols-[1fr_360px]">
      <form onSubmit={submit} className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-3xl md:text-4xl">Start a circle</h1>
          <p className="mt-1 text-muted">Set it up once. Colo keeps everyone on schedule.</p>
        </div>

        <Field label="Circle name" hint="Something your members will recognise">
          <input className="field" required maxLength={40} placeholder="e.g. Office ajo" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>

        <Field label={`Each person pays (${PI_LABEL})`}>
          <input className="field text-lg font-semibold" required inputMode="decimal" pattern="\d+(\.\d{1,7})?" value={amount} onChange={(e) => setAmount(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {QUICK_AMOUNTS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setAmount(String(n))}
                className={`rounded-full border px-3 py-1 text-sm font-semibold ${value === n ? "border-ink bg-ink text-white" : "border-line text-muted hover:text-ink"}`}
              >
                {n} {PI_LABEL}
              </button>
            ))}
          </div>
        </Field>

        <Field label="How often">
          <div className="seg">
            {FREQUENCIES.map((d) => (
              <button key={d} type="button" aria-pressed={periodDays === d} onClick={() => setPeriodDays(d)}>
                {frequencyLabel(d)}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Number of people" hint="Including you. Everyone collects once.">
          <div className="flex items-center gap-3">
            <button type="button" className="btn btn-ghost !min-h-[44px] !w-11 !px-0 text-xl" onClick={() => setSize(Math.max(3, size - 1))} aria-label="Fewer people">−</button>
            <span className="w-24 text-center font-display text-2xl">{size}</span>
            <button type="button" className="btn btn-ghost !min-h-[44px] !w-11 !px-0 text-xl" onClick={() => setSize(Math.min(12, size + 1))} aria-label="More people">+</button>
          </div>
        </Field>

        <Field label="First payment due">
          <input className="field" type="datetime-local" required value={firstDue} onChange={(e) => setFirstDue(e.target.value)} />
        </Field>

        <Field label="Who collects first">
          <div className="seg">
            <button type="button" aria-pressed={orderMode === "random"} onClick={() => setOrderMode("random")}>Random draw</button>
            <button type="button" aria-pressed={orderMode === "join"} onClick={() => setOrderMode("join")}>Order of joining</button>
          </div>
        </Field>

        <div className="flex flex-col gap-2">
          <button className="btn btn-brand w-full" disabled={!!busy}>
            {busy ?? (charges ? `Start circle · ${formatPi(CIRCLE_FEE)}` : "Start circle")}
          </button>
          {charges && <p className="text-center text-xs text-muted">A one-time fee to start. Joining is always free.</p>}
          {error && <p className="rounded-[12px] bg-bad/10 px-3 py-2 text-sm font-semibold text-bad">{error}</p>}
        </div>
      </form>

      <aside className="flex flex-col gap-4 md:grid md:grid-cols-2 lg:sticky lg:top-24 lg:flex lg:self-start">
        <div className="card-dark p-6">
          <p className="eyebrow text-white/60">Preview</p>
          <p className="mt-2 truncate font-display text-2xl">{name || "Your circle"}</p>
          <p className="mt-4 text-sm text-white/60">Each round, one person collects</p>
          <p className="font-display text-4xl">{formatPi(pot)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <Mini label="Each pays" value={formatPi(value)} />
            <Mini label="Rounds" value={`${size} · ${frequencyLabel(periodDays).toLowerCase()}`} />
            <Mini label="First due" value={dueIso ? formatDate(dueIso) : "—"} />
            <Mini label="Order" value={orderMode === "random" ? "Random draw" : "Join order"} />
          </div>
          <div className="mt-5 flex items-center">
            {Array.from({ length: size }, (_, i) => (
              <span key={i} className={i ? "-ml-2" : ""}>
                {i === 0 ? <Avatar name={me.username} size={30} ring /> : <span className="inline-block size-[30px] rounded-full border-2 border-dashed border-white/30 bg-white/5" />}
              </span>
            ))}
          </div>
        </div>
        <div className="card flex gap-3 p-4 text-sm">
          <ShieldIcon className="size-5 shrink-0 text-brand-deep" />
          <p className="text-muted">Members pay each other straight from Pi Wallet. Colo only confirms payments on the Pi blockchain.</p>
        </div>
      </aside>
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[14px] bg-white/8 px-3 py-2">
      <p className="text-[11px] text-white/55">{label}</p>
      <p className="truncate font-semibold">{value}</p>
    </div>
  );
}
