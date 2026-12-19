import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import Link from "next/link";
import { AccountProvider } from "@/components/account";
import { HeaderAccount } from "@/components/header-account";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: "Colo · Savings circles nobody can run away with",
  description:
    "Ajo and esusu with your people, paid in Pi. Members pay each other directly and Colo checks every payment on the Pi blockchain, so nobody holds the pot, not even us.",
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <AccountProvider>
          <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
            <div className="wrap flex h-16 items-center justify-between gap-3">
              <Link href="/" className="flex items-center gap-2" aria-label="Colo home">
                <span className="grid size-9 place-items-center rounded-[12px] bg-clay font-display text-lg text-white">c</span>
                <span className="font-display text-xl">colo</span>
              </Link>
              <HeaderAccount />
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-line py-6 text-xs text-muted">
            <div className="wrap flex flex-col gap-1 sm:flex-row sm:justify-between">
              <span>This app works on the Pi Network. Colo is independent and not made by Pi Network.</span>
              <span>Colo never holds your Pi. Members pay each other directly.</span>
            </div>
          </footer>
        </AccountProvider>
      </body>
    </html>
  );
}
