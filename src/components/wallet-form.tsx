"use client";

import { useState } from "react";
import { useAccount } from "./account";

export function WalletForm() {
  const { saveWallet } = useAccount();
  const [wallet, setWallet] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="card flex flex-col gap-3 border-clay/40 bg-clay-soft p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
          await saveWallet(wallet);
        } catch (err) {
          setError(err instanceof Error ? err.message : String(err));
        } finally {
          setBusy(false);
        }
      }}
    >
      <div>
        <p className="font-display text-lg">Add your Pi wallet address</p>
        <p className="text-sm text-muted">
          Members pay you here when it&apos;s your turn, and Colo uses it to confirm your payments. Find it in Pi Wallet: tap your
          balance, then copy the address that starts with G.
        </p>
      </div>
      <input className="field font-mono text-sm" placeholder="G…" value={wallet} onChange={(e) => setWallet(e.target.value)} spellCheck={false} />
      <button className="btn btn-ink" disabled={busy || wallet.trim().length < 56}>
        {busy ? "Checking…" : "Save wallet"}
      </button>
      {error && <p className="text-sm font-semibold text-bad">{error}</p>}
    </form>
  );
}
