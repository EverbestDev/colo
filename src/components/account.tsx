"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { piSignIn } from "@/lib/pi-client";

export type Trust = { onTime: number; due: number; score: number | null };
export type Me = { uid: string; username: string; wallet: string | null; trust?: Trust };

type AccountState = {
  me: Me | null;
  status: "loading" | "signed-out" | "ready";
  busy: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  mockSignIn: (username: string) => Promise<void>;
  signOut: () => Promise<void>;
  saveWallet: (wallet: string) => Promise<void>;
  refresh: () => Promise<void>;
};

const AccountContext = createContext<AccountState | null>(null);

async function send(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Something went wrong");
  return data;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [status, setStatus] = useState<AccountState["status"]>("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const { user } = await send("/api/auth", "GET");
    setMe(user);
    setStatus(user ? "ready" : "signed-out");
  }, []);

  useEffect(() => {
    let active = true;
    send("/api/auth", "GET")
      .then(({ user }) => {
        if (!active) return;
        setMe(user);
        setStatus(user ? "ready" : "signed-out");
      })
      .catch(() => active && setStatus("signed-out"));
    return () => {
      active = false;
    };
  }, []);

  const run = useCallback(async (task: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await task();
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setError(message === "NOT_PI_BROWSER" ? "Open Colo in Pi Browser to sign in with Pi." : message);
    } finally {
      setBusy(false);
    }
  }, []);

  const signIn = useCallback(
    () =>
      run(async () => {
        const auth = await piSignIn();
        await send("/api/auth", "POST", { accessToken: auth.accessToken });
        if (auth.user.wallet_address) await send("/api/wallet", "PUT", { wallet: auth.user.wallet_address }).catch(() => undefined);
        await refresh();
      }),
    [run, refresh],
  );

  const mockSignIn = useCallback(
    (username: string) =>
      run(async () => {
        await send("/api/auth", "POST", { mockUsername: username });
        await refresh();
      }),
    [run, refresh],
  );

  const signOut = useCallback(
    () =>
      run(async () => {
        await send("/api/auth", "DELETE");
        setMe(null);
        setStatus("signed-out");
      }),
    [run],
  );

  const saveWallet = useCallback(
    async (wallet: string) => {
      await send("/api/wallet", "PUT", { wallet });
      await refresh();
    },
    [refresh],
  );

  return (
    <AccountContext.Provider value={{ me, status, busy, error, signIn, mockSignIn, signOut, saveWallet, refresh }}>
      {children}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside AccountProvider");
  return ctx;
}

export { send };
