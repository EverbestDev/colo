import "server-only";

const API = "https://api.minepi.com/v2";

export type PiUser = { uid: string; username: string };

export type PaymentDTO = {
  identifier: string;
  user_uid: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  direction: "user_to_app" | "app_to_user";
  network: string;
  status: {
    developer_approved: boolean;
    transaction_verified: boolean;
    developer_completed: boolean;
    cancelled: boolean;
    user_cancelled: boolean;
  };
  transaction: null | { txid: string; verified: boolean; _link: string };
};

function serverKey() {
  const key = process.env.PI_API_KEY;
  if (!key) throw new Error("PI_API_KEY is not set");
  return `Key ${key}`;
}

async function call<T>(path: string, init: RequestInit & { auth: string }): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: init.auth, "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Pi API ${path} failed: ${res.status} ${await res.text()}`);
  return res.json() as Promise<T>;
}

// The access token from Pi.authenticate is only trusted after /me confirms it.
export async function verifyAccessToken(accessToken: string): Promise<PiUser> {
  const me = await call<{ uid: string; username?: string }>("/me", { auth: `Bearer ${accessToken}` });
  return { uid: me.uid, username: me.username ?? "pioneer" };
}

export const getPayment = (id: string) => call<PaymentDTO>(`/payments/${id}`, { auth: serverKey() });

export const approvePayment = (id: string) =>
  call<PaymentDTO>(`/payments/${id}/approve`, { method: "POST", auth: serverKey() });

export const completePayment = (id: string, txid: string) =>
  call<PaymentDTO>(`/payments/${id}/complete`, { method: "POST", auth: serverKey(), body: JSON.stringify({ txid }) });

export const cancelPayment = (id: string) =>
  call<PaymentDTO>(`/payments/${id}/cancel`, { method: "POST", auth: serverKey() });
