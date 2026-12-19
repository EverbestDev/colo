import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Use · Colo" };

const UPDATED = "19 December 2026";

export default function Terms() {
  return (
    <>
      <h1>Terms of Use</h1>
      <p className="updated">Last updated {UPDATED}</p>

      <p>By using Colo you agree to these terms. Please read them; they&apos;re written to be understood.</p>

      <h2>What Colo is</h2>
      <p>
        Colo is a tool for organising savings circles (ajo, esusu) on the Pi Network. It keeps the schedule, tells members who to pay,
        and confirms payments by reading the public Pi blockchain. Colo is not a bank, a savings account or a lender, and it does not
        hold, move or guarantee anyone&apos;s Pi.
      </p>

      <h2>How payments work</h2>
      <p>
        Members send contributions directly from their own Pi Wallet to the member collecting that round. Colo is not part of that
        transfer. Check the wallet address and amount before you send: blockchain payments can&apos;t be reversed, and Colo can&apos;t
        recover Pi sent to the wrong address.
      </p>

      <h2>Trust between members</h2>
      <p>
        A savings circle depends on every member paying. Colo shows each member&apos;s payment history and on-time score to help you
        choose who to save with, but it can&apos;t force anyone to pay and isn&apos;t responsible if a member misses payments or leaves a
        circle. Only join circles with people you&apos;re willing to trust.
      </p>

      <h2>Fees</h2>
      <p>Joining a circle is free. Starting a circle costs a small one-time Pi fee, shown before you confirm it in Pi. Fees aren&apos;t refundable once paid.</p>

      <h2>Your responsibilities</h2>
      <ul>
        <li>You must be 18 or older and follow the laws where you live.</li>
        <li>Use only your own Pi account and wallet.</li>
        <li>Don&apos;t use Colo for fraud, money laundering or anything illegal.</li>
        <li>Keep your Pi passphrase private. Colo will never ask for it.</li>
      </ul>

      <h2>Availability</h2>
      <p>
        We work to keep Colo running and accurate, but it&apos;s provided &ldquo;as is&rdquo;, without guarantees. Confirmations depend on the
        Pi Network and its blockchain being available.
      </p>

      <h2>Pi Network</h2>
      <p>This app works on the Pi Network. Colo is independent and is not made, sponsored or endorsed by Pi Network.</p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms and will change the date above when we do. Questions: open an issue at{" "}
        <a href="https://github.com/EverbestDev/colo/issues">github.com/EverbestDev/colo/issues</a>.
      </p>
    </>
  );
}
