import { fail, json, requireUid } from "@/lib/api";
import { createCircle, getUser, myCircles, type Frequency, type OrderMode } from "@/lib/circles";
import { CIRCLE_FEE } from "@/lib/config";
import { claimFeePayment } from "@/lib/fees";

export async function GET() {
  const uid = await requireUid();
  if (typeof uid !== "string") return uid;
  return json({ circles: await myCircles(uid) });
}

export async function POST(req: Request) {
  const uid = await requireUid();
  if (typeof uid !== "string") return uid;
  const user = await getUser(uid);
  if (!user?.wallet) return fail("Add your Pi wallet address first, so members know where to pay you.");

  const b = (await req.json().catch(() => ({}))) as Partial<{
    name: string;
    amount: number;
    size: number;
    periodDays: number;
    firstDue: string;
    orderMode: string;
    paymentId: string;
  }>;
  const name = b.name?.trim().slice(0, 40) ?? "";
  const amount = Number(b.amount);
  const size = Number(b.size);
  const periodDays = Number(b.periodDays) as Frequency;
  const firstDue = new Date(b.firstDue ?? "");
  const orderMode = (b.orderMode === "random" ? "random" : "join") as OrderMode;

  if (name.length < 2) return fail("Give the circle a name");
  if (!(amount > 0 && amount <= 1000)) return fail("Contribution must be between 0 and 1,000 Pi");
  if (!(Number.isInteger(size) && size >= 3 && size <= 12)) return fail("A circle needs 3 to 12 members");
  if (![7, 14, 30].includes(periodDays)) return fail("Pick weekly, every 2 weeks or monthly");
  if (!(firstDue.getTime() > Date.now())) return fail("The first payment date must be in the future");

  let feePaymentId: string | null = null;
  if (CIRCLE_FEE > 0 && !uid.startsWith("mock-")) {
    if (!b.paymentId) return fail(`Starting a circle costs ${CIRCLE_FEE} Pi`);
    if (!(await claimFeePayment(b.paymentId, uid))) return fail("We couldn't confirm your start fee. Try again.");
    feePaymentId = b.paymentId;
  }

  const code = await createCircle({ creatorUid: uid, name, amount, size, periodDays, firstDue, orderMode, feePaymentId });
  return json({ code });
}
