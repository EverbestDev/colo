"use client";

import { useState } from "react";
import { useAccount } from "./account";

const mockEnabled = process.env.NODE_ENV !== "production";

export function SignIn({ cta = "Sign in with Pi" }: { cta?: string }) {
  const { signIn, mockSignIn, busy, error } = useAccount();
  const [mockName, setMockName] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <button className="btn btn-ink w-full sm:w-auto" disabled={busy} onClick={signIn}>
        {busy ? "Waiting for Pi…" : cta}
      </button>
      <p className="text-xs text-muted">Opens in Pi Browser. We only ask for your username and wallet address.</p>
      {error && <p className="rounded-[12px] bg-bad/10 px-3 py-2 text-sm font-semibold text-bad">{error}</p>}
      {mockEnabled && (
        <form
          className="mt-2 flex gap-2 rounded-[12px] border border-dashed border-line p-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (mockName.trim()) mockSignIn(mockName.trim());
          }}
        >
          <input className="field !min-h-[40px] text-sm" placeholder="Dev only: test username" value={mockName} onChange={(e) => setMockName(e.target.value)} />
          <button className="btn btn-ghost !min-h-[40px] text-sm">Test login</button>
        </form>
      )}
    </div>
  );
}
