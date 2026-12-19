import Link from "next/link";
import { Logo } from "@/components/ui";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-line">
        <div className="wrap flex h-16 items-center justify-between">
          <Logo />
          <nav className="flex gap-4 text-sm font-semibold text-muted">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
          </nav>
        </div>
      </header>
      <main className="wrap max-w-[760px] flex-1 py-10 md:py-14">
        <article className="legal">{children}</article>
      </main>
      <footer className="border-t border-line py-6 text-xs text-muted">
        <div className="wrap">This app works on the Pi Network. Colo is independent and not made by Pi Network.</div>
      </footer>
    </>
  );
}
