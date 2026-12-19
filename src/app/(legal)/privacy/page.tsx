import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy · Colo" };

const UPDATED = "19 December 2026";

export default function Privacy() {
  return (
    <>
      <h1>Privacy Policy</h1>
      <p className="updated">Last updated {UPDATED}</p>

      <p>
        Colo helps groups run savings circles (ajo, esusu) on the Pi Network. This policy explains what we collect, why, and the
        choices you have. We keep it short because we collect very little.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Your Pi account identity:</b> your Pi user ID and username, shared by Pi when you choose &ldquo;Sign in with Pi&rdquo;.</li>
        <li><b>Your Pi wallet address:</b> shared by Pi or entered by you, so members know where to pay you and so Colo can confirm your payments.</li>
        <li><b>Circle details you create or join:</b> circle name, contribution amount, schedule, members and payout order.</li>
        <li><b>Payment records:</b> transaction IDs, amounts and times of contributions, read from the public Pi blockchain.</li>
        <li><b>Start-fee payments:</b> the Pi payment ID and transaction ID when you pay to start a circle.</li>
      </ul>
      <p>We do not collect your Pi passphrase, private keys, phone number, email address, contacts or location. Colo never holds or moves your Pi.</p>

      <h2>How we use it</h2>
      <p>
        Only to run Colo: signing you in, showing circles to their members, telling members who to pay and when, confirming payments,
        and calculating on-time scores. We do not sell your data, use it for advertising, or share it with anyone except the services
        that host Colo.
      </p>

      <h2>Who can see what</h2>
      <p>
        Members of a circle can see each other&apos;s usernames, wallet addresses, payment status and on-time scores, because they need
        them to pay each other and decide who to save with. People who open an invite link without joining see the circle&apos;s name,
        amount, schedule and members&apos; usernames, but not wallet addresses. Payments themselves are public on the Pi blockchain, as
        with any Pi transfer.
      </p>

      <h2>Cookies</h2>
      <p>Colo uses one essential cookie to keep you signed in. We use no tracking or advertising cookies.</p>

      <h2>Where data is stored</h2>
      <p>
        Colo runs on Vercel (hosting) and Neon (database). Data is kept for as long as your account or circles are active, so circle
        history and on-time scores stay accurate.
      </p>

      <h2>Your choices</h2>
      <p>
        You can sign out at any time. To have your account and data deleted, open a request at{" "}
        <a href="https://github.com/EverbestDev/colo/issues">github.com/EverbestDev/colo/issues</a>. Records of payments already on the Pi
        blockchain are public and can&apos;t be removed by anyone.
      </p>

      <h2>Children</h2>
      <p>Colo is for people aged 18 and over.</p>

      <h2>Changes</h2>
      <p>If this policy changes, we&apos;ll update the date above and, for important changes, tell you in the app.</p>
    </>
  );
}
