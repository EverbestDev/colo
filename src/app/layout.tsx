import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { AccountProvider } from "@/components/account";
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
        <AccountProvider>{children}</AccountProvider>
      </body>
    </html>
  );
}
