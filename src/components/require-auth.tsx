"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAccount } from "./account";

// Sends signed-out visitors to sign-in, and signed-in users without a wallet to onboarding.
export function RequireAuth({ children, wallet = true }: { children: React.ReactNode; wallet?: boolean }) {
  const { me, status } = useAccount();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (status === "signed-out") router.replace(`/signin?next=${encodeURIComponent(path)}`);
    else if (status === "ready" && wallet && !me?.wallet) router.replace(`/onboarding?next=${encodeURIComponent(path)}`);
  }, [status, me?.wallet, wallet, path, router]);

  if (status !== "ready" || (wallet && !me?.wallet)) {
    return (
      <div className="wrap py-10">
        <div className="h-48 animate-pulse rounded-[24px] bg-surface" />
      </div>
    );
  }
  return <>{children}</>;
}
