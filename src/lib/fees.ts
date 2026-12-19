import "server-only";
import { db } from "./db";
import { CIRCLE_FEE } from "./config";
import { approvePayment, cancelPayment, completePayment, getPayment, type PaymentDTO } from "./pi-server";

const isFee = (p: PaymentDTO) =>
  p.direction === "user_to_app" && Math.abs(p.amount - CIRCLE_FEE) < 1e-7 && p.metadata?.kind === "circle_fee";

export async function approveFee(paymentId: string, uid: string): Promise<boolean> {
  const payment = await getPayment(paymentId);
  if (payment.user_uid !== uid || !isFee(payment)) {
    await cancelPayment(paymentId).catch(() => undefined);
    return false;
  }
  await (await db()).query(
    `insert into payments (id, uid, amount, status) values ($1, $2, $3, 'approved') on conflict (id) do nothing`,
    [paymentId, uid, payment.amount],
  );
  await approvePayment(paymentId);
  return true;
}

export async function completeFee(paymentId: string, txid: string, uid: string): Promise<boolean> {
  const payment = await getPayment(paymentId);
  if (payment.user_uid !== uid || !isFee(payment)) return false;
  await completePayment(paymentId, txid);
  await (await db()).query(
    `insert into payments (id, uid, amount, status, txid) values ($1, $2, $3, 'completed', $4)
     on conflict (id) do update set status = 'completed', txid = excluded.txid`,
    [paymentId, uid, payment.amount, txid],
  );
  return true;
}

// A completed fee can start exactly one circle.
export async function claimFeePayment(paymentId: string, uid: string): Promise<boolean> {
  const rows = await (await db()).query(
    `update payments set circle_code = 'claimed' where id = $1 and uid = $2 and status = 'completed' and circle_code is null returning id`,
    [paymentId, uid],
  );
  return rows.length === 1;
}
