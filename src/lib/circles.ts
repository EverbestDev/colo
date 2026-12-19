import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import { db } from "./db";
import { paymentsTo } from "./horizon";

export type Frequency = 7 | 14 | 30;
export type OrderMode = "join" | "random";

export type User = { uid: string; username: string; wallet: string | null };

type CircleRow = {
  id: number;
  code: string;
  name: string;
  creator_uid: string;
  amount: string;
  size: number;
  period_days: number;
  first_due: Date;
  order_mode: OrderMode;
  status: "forming" | "active" | "done";
  activated_at: Date | null;
  created_at: Date;
};

export type Member = User & { position: number | null; trust: Trust };
export type Trust = { onTime: number; due: number; score: number | null };

export type Contribution = { round: number; payerUid: string; txid: string; paidAt: string; onTime: boolean };

export type Round = {
  number: number;
  due: string;
  opens: string;
  recipientUid: string | null;
  paid: Contribution[];
  expected: number;
  complete: boolean;
  overdue: boolean;
};

export type CircleView = {
  code: string;
  name: string;
  creatorUid: string;
  amount: number;
  size: number;
  periodDays: number;
  firstDue: string;
  orderMode: OrderMode;
  status: CircleRow["status"];
  members: Member[];
  rounds: Round[];
  currentRound: number | null;
  pot: number;
};

const DAY = 86_400_000;
const CODE_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";

function newCode() {
  return Array.from(randomBytes(7), (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export async function upsertUser(uid: string, username: string): Promise<User> {
  const sql = await db();
  const [row] = await sql.query<User>(
    `insert into users (uid, username) values ($1, $2)
     on conflict (uid) do update set username = excluded.username
     returning uid, username, wallet`,
    [uid, username],
  );
  return row;
}

export async function getUser(uid: string): Promise<User | null> {
  const [row] = await (await db()).query<User>("select uid, username, wallet from users where uid = $1", [uid]);
  return row ?? null;
}

export async function setWallet(uid: string, wallet: string) {
  await (await db()).query("update users set wallet = $2 where uid = $1", [uid, wallet]);
}

export async function createCircle(input: {
  creatorUid: string;
  name: string;
  amount: number;
  size: number;
  periodDays: Frequency;
  firstDue: Date;
  orderMode: OrderMode;
  feePaymentId: string | null;
}): Promise<string> {
  const sql = await db();
  const code = newCode();
  const [circle] = await sql.query<{ id: number }>(
    `insert into circles (code, name, creator_uid, amount, size, period_days, first_due, order_mode, fee_payment_id)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id`,
    [code, input.name, input.creatorUid, input.amount, input.size, input.periodDays, input.firstDue, input.orderMode, input.feePaymentId],
  );
  await sql.query("insert into members (circle_id, uid) values ($1, $2)", [circle.id, input.creatorUid]);
  return code;
}

async function circleRow(code: string): Promise<CircleRow | null> {
  const [row] = await (await db()).query<CircleRow>("select * from circles where code = $1", [code]);
  return row ?? null;
}

export async function joinCircle(code: string, uid: string): Promise<"joined" | "already" | "full" | "missing"> {
  const sql = await db();
  const circle = await circleRow(code);
  if (!circle) return "missing";
  const members = await sql.query<{ uid: string }>("select uid from members where circle_id = $1 order by joined_at", [circle.id]);
  if (members.some((m) => m.uid === uid)) return "already";
  if (circle.status !== "forming" || members.length >= circle.size) return "full";

  await sql.query("insert into members (circle_id, uid) values ($1, $2)", [circle.id, uid]);
  const all = [...members.map((m) => m.uid), uid];
  if (all.length === circle.size) {
    const order = circle.order_mode === "random" ? shuffle(all) : all;
    for (const [i, memberUid] of order.entries()) {
      await sql.query("update members set position = $3 where circle_id = $1 and uid = $2", [circle.id, memberUid, i + 1]);
    }
    await sql.query("update circles set status = 'active', activated_at = now() where id = $1", [circle.id]);
  }
  return "joined";
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export async function trustFor(uids: string[]): Promise<Map<string, Trust>> {
  const result = new Map<string, Trust>(uids.map((u) => [u, { onTime: 0, due: 0, score: null }]));
  if (!uids.length) return result;
  const sql = await db();
  const circles = await sql.query<CircleRow>(
    `select c.* from circles c join members m on m.circle_id = c.id
     where m.uid = any($1) and c.status <> 'forming' group by c.id`,
    [uids],
  );
  for (const circle of circles) {
    const view = await buildView(circle);
    const now = Date.now();
    for (const round of view.rounds) {
      for (const member of view.members) {
        const trust = result.get(member.uid);
        if (!trust || member.uid === round.recipientUid) continue;
        const paid = round.paid.find((p) => p.payerUid === member.uid);
        if (paid) {
          trust.due += 1;
          if (paid.onTime) trust.onTime += 1;
        } else if (new Date(round.due).getTime() < now) {
          trust.due += 1;
        }
      }
    }
  }
  for (const trust of result.values()) trust.score = trust.due ? Math.round((trust.onTime / trust.due) * 100) : null;
  return result;
}

async function buildView(circle: CircleRow, withTrust = false): Promise<CircleView> {
  const sql = await db();
  const members = await sql.query<User & { position: number | null }>(
    `select u.uid, u.username, u.wallet, m.position from members m join users u on u.uid = m.uid
     where m.circle_id = $1 order by coalesce(m.position, 999), m.joined_at`,
    [circle.id],
  );
  const contributions = await sql.query<{ round: number; payer_uid: string; txid: string; paid_at: Date; on_time: boolean }>(
    "select round, payer_uid, txid, paid_at, on_time from contributions where circle_id = $1",
    [circle.id],
  );
  const trust = withTrust ? await trustFor(members.map((m) => m.uid)) : new Map<string, Trust>();

  const amount = Number(circle.amount);
  const firstDue = new Date(circle.first_due).getTime();
  const activated = circle.activated_at ? new Date(circle.activated_at).getTime() : null;
  const rounds: Round[] = Array.from({ length: circle.size }, (_, i) => {
    const due = firstDue + i * circle.period_days * DAY;
    const opens = Math.min(due, Math.max(activated ?? Date.now(), i === 0 ? 0 : firstDue + (i - 1) * circle.period_days * DAY));
    const recipient = members.find((m) => m.position === i + 1)?.uid ?? null;
    const paid = contributions
      .filter((c) => c.round === i + 1)
      .map((c) => ({ round: c.round, payerUid: c.payer_uid, txid: c.txid, paidAt: new Date(c.paid_at).toISOString(), onTime: c.on_time }));
    const expected = circle.size - 1;
    return {
      number: i + 1,
      due: new Date(due).toISOString(),
      opens: new Date(opens).toISOString(),
      recipientUid: recipient,
      paid,
      expected,
      complete: paid.length >= expected,
      overdue: due < Date.now(),
    };
  });
  const current = circle.status === "active" ? (rounds.find((r) => !r.complete)?.number ?? null) : null;

  return {
    code: circle.code,
    name: circle.name,
    creatorUid: circle.creator_uid,
    amount,
    size: circle.size,
    periodDays: circle.period_days,
    firstDue: new Date(circle.first_due).toISOString(),
    orderMode: circle.order_mode,
    status: circle.status,
    members: members.map((m) => ({ ...m, trust: trust.get(m.uid) ?? { onTime: 0, due: 0, score: null } })),
    rounds,
    currentRound: current,
    pot: amount * (circle.size - 1),
  };
}

export async function circleView(code: string): Promise<CircleView | null> {
  const circle = await circleRow(code);
  return circle ? buildView(circle, true) : null;
}

export async function myCircles(uid: string): Promise<CircleView[]> {
  const sql = await db();
  const rows = await sql.query<CircleRow>(
    "select c.* from circles c join members m on m.circle_id = c.id where m.uid = $1 order by c.created_at desc",
    [uid],
  );
  return Promise.all(rows.map((row) => buildView(row)));
}

// Looks for each unpaid member's transfer to this round's recipient on the Pi blockchain.
export async function verifyCircle(code: string): Promise<number> {
  const circle = await circleRow(code);
  if (!circle || circle.status !== "active") return 0;
  const view = await buildView(circle);
  const sql = await db();
  let found = 0;

  for (const round of view.rounds) {
    if (round.complete || new Date(round.opens).getTime() > Date.now()) continue;
    const recipient = view.members.find((m) => m.uid === round.recipientUid);
    if (!recipient?.wallet) continue;
    const incoming = await paymentsTo(recipient.wallet, new Date(round.opens));
    for (const payer of view.members) {
      if (payer.uid === recipient.uid || !payer.wallet || round.paid.some((p) => p.payerUid === payer.uid)) continue;
      const match = incoming
        .filter((p) => p.from === payer.wallet && p.amount + 1e-7 >= view.amount)
        .sort((a, b) => a.at.getTime() - b.at.getTime());
      for (const payment of match) {
        const inserted = await sql.query(
          `insert into contributions (circle_id, round, payer_uid, recipient_uid, amount, txid, paid_at, on_time)
           values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict do nothing returning txid`,
          [circle.id, round.number, payer.uid, recipient.uid, payment.amount, payment.txid, payment.at, payment.at.getTime() <= new Date(round.due).getTime()],
        );
        if (inserted.length) {
          found += 1;
          break;
        }
      }
    }
  }

  const after = await buildView(circle);
  if (after.rounds.every((r) => r.complete)) await sql.query("update circles set status = 'done' where id = $1", [circle.id]);
  return found;
}
