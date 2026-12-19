import { fail, json, requireUid } from "@/lib/api";
import { approveFee, completeFee } from "@/lib/fees";

// Called by the Pi SDK callbacks: approve before the user signs, complete once the transaction is on-chain.
export async function POST(req: Request) {
  const uid = await requireUid();
  if (typeof uid !== "string") return uid;
  const { action, paymentId, txid } = (await req.json().catch(() => ({}))) as {
    action?: "approve" | "complete";
    paymentId?: string;
    txid?: string;
  };
  if (!paymentId) return fail("Missing payment id");
  try {
    if (action === "approve") return (await approveFee(paymentId, uid)) ? json({ ok: true }) : fail("This payment isn't a Colo start fee", 403);
    if (action === "complete" && txid) return (await completeFee(paymentId, txid, uid)) ? json({ ok: true }) : fail("Payment mismatch", 403);
    return fail("Unknown action");
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Pi payment error", 502);
  }
}
