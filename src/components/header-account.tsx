"use client";

import Link from "next/link";
import { useAccount } from "./account";
import { TrustBadge } from "./trust-badge";

export function HeaderAccount() {
  const { me, status, signOut } = useAccount();
  if (status === "loading") return <span className="h-10 w-28 animate-pulse rounded-[12px] bg-surface" />;
  if (!me) return null;
  return (
    <div className="flex items-center gap-2">
      <Link href="/new" className="btn btn-brand !min-h-[40px] !px-4 text-sm">
        New circle
      </Link>
      <button onClick={signOut} className="hidden items-center gap-2 rounded-[12px] px-2 py-1.5 text-sm hover:bg-surface sm:flex" title="Sign out">
        <span className="font-semibold">@{me.username}</span>
        <TrustBadge trust={me.trust} />
      </button>
    </div>
  );
}
