import "server-only";
import { HORIZON_URL } from "./config";

export type ChainPayment = { txid: string; from: string; to: string; amount: number; at: Date; memo?: string };

type HorizonRecord = {
  type: string;
  from?: string;
  to?: string;
  amount?: string;
  asset_type?: string;
  transaction_hash: string;
  created_at: string;
  transaction?: { memo?: string };
};

export const isPiAddress = (value: string) => /^G[A-Z2-7]{55}$/.test(value);

export async function accountExists(address: string): Promise<boolean> {
  const res = await fetch(`${HORIZON_URL}/accounts/${address}`, { cache: "no-store" });
  return res.ok;
}

// Native Pi payments received by an address since a given time, newest first.
export async function paymentsTo(address: string, since: Date): Promise<ChainPayment[]> {
  const out: ChainPayment[] = [];
  let url: string | null = `${HORIZON_URL}/accounts/${address}/payments?order=desc&limit=100&join=transactions`;
  for (let page = 0; url && page < 5; page++) {
    const res: Response = await fetch(url, { cache: "no-store" });
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`Horizon ${res.status}`);
    const body = (await res.json()) as { _embedded: { records: HorizonRecord[] }; _links: { next?: { href: string } } };
    const records = body._embedded.records;
    for (const r of records) {
      const at = new Date(r.created_at);
      if (at < since) return out;
      if (r.type === "payment" && r.asset_type === "native" && r.to === address && r.from) {
        out.push({ txid: r.transaction_hash, from: r.from, to: r.to, amount: Number(r.amount), at, memo: r.transaction?.memo });
      }
    }
    url = records.length === 100 ? (body._links.next?.href ?? null) : null;
  }
  return out;
}
