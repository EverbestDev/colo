"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/account";
import { Avatar, HomeIcon, Logo, PlusIcon, UserIcon } from "@/components/ui";

const TABS = [
  { href: "/home", label: "Home", Icon: HomeIcon },
  { href: "/new", label: "New circle", Icon: PlusIcon },
  { href: "/profile", label: "Profile", Icon: UserIcon },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { me, status } = useAccount();
  const path = usePathname();
  const signedIn = status === "ready" && me;

  return (
    <>
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
        <div className="wrap flex h-16 items-center justify-between gap-3">
          <Logo href={signedIn ? "/home" : "/"} />
          {signedIn ? (
            <nav className="flex items-center gap-1">
              {TABS.map(({ href, label }) => (
                <Link
                  key={href}
                  href={href}
                  className={`hidden rounded-[10px] px-3 py-2 text-sm font-semibold md:inline-flex ${path === href ? "bg-surface text-ink" : "text-muted hover:text-ink"}`}
                >
                  {label}
                </Link>
              ))}
              <Link href="/profile" className="ml-1" aria-label="Your profile">
                <Avatar name={me.username} size={34} />
              </Link>
            </nav>
          ) : status === "signed-out" ? (
            <Link href={`/signin?next=${encodeURIComponent(path)}`} className="btn btn-ink !min-h-[40px] text-sm">
              Sign in
            </Link>
          ) : null}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {signedIn && (
        <nav className="tabbar fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden" aria-label="App">
          <div className="grid grid-cols-3">
            {TABS.map(({ href, label, Icon }) => {
              const active = path === href;
              return (
                <Link key={href} href={href} className={`flex flex-col items-center gap-1 py-2 text-[11px] font-semibold ${active ? "text-ink" : "text-muted"}`}>
                  {href === "/new" ? (
                    <span className="-mt-5 grid size-12 place-items-center rounded-[16px] bg-brand text-white shadow-[0_10px_24px_-8px_rgba(14,159,110,0.7)]">
                      <Icon className="size-6" />
                    </span>
                  ) : (
                    <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? "bg-brand-soft text-brand-deep" : ""}`}>
                      <Icon className="size-5" />
                    </span>
                  )}
                  {label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      <footer className="hidden border-t border-line py-6 text-xs text-muted md:block">
        <div className="wrap flex justify-between">
          <span>This app works on the Pi Network. Colo is independent and not made by Pi Network.</span>
          <span className="flex gap-4"><Link href="/privacy" className="hover:text-ink">Privacy</Link><Link href="/terms" className="hover:text-ink">Terms</Link><span>Colo never holds your Pi.</span></span>
        </div>
      </footer>
    </>
  );
}
