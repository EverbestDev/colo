"use client";

import { CIRCLE_FEE, PI_SANDBOX } from "./config";

type PaymentDTO = { identifier: string; transaction: null | { txid: string } };
type AuthResult = { accessToken: string; user: { uid: string; username: string; wallet_address?: string } };

type PiSdk = {
  init(options: { version: string; sandbox?: boolean }): void;
  authenticate(scopes: string[], onIncompletePaymentFound: (p: PaymentDTO) => void): Promise<AuthResult>;
  createPayment(
    data: { amount: number; memo: string; metadata: Record<string, unknown> },
    callbacks: {
      onReadyForServerApproval: (paymentId: string) => void;
      onReadyForServerCompletion: (paymentId: string, txid: string) => void;
      onCancel: (paymentId: string) => void;
      onError: (error: Error, payment?: PaymentDTO) => void;
    },
  ): void;
};

declare global {
  interface Window {
    Pi?: PiSdk;
  }
}

let loading: Promise<PiSdk> | undefined;

export function loadPi(): Promise<PiSdk> {
  loading ??= new Promise<PiSdk>((resolve, reject) => {
    if (window.Pi) return resolve(window.Pi);
    const script = document.createElement("script");
    script.src = "https://sdk.minepi.com/pi-sdk.js";
    script.onload = () => {
      window.Pi!.init({ version: "2.0", sandbox: PI_SANDBOX });
      resolve(window.Pi!);
    };
    script.onerror = () => reject(new Error("Couldn't load the Pi SDK"));
    document.head.appendChild(script);
  });
  loading.catch(() => (loading = undefined));
  return loading;
}

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Request failed");
  return data;
}

// A payment the user already signed but we never completed (e.g. the app was closed mid-way).
function finishIncomplete(payment: PaymentDTO) {
  if (payment.transaction) post("/api/payments", { action: "complete", paymentId: payment.identifier, txid: payment.transaction.txid }).catch(() => undefined);
}

export async function piSignIn(): Promise<AuthResult> {
  const pi = await loadPi();
  const auth = await Promise.race([
    pi.authenticate(["username", "payments", "wallet_address"], finishIncomplete),
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("NOT_PI_BROWSER")), 20_000)),
  ]);
  return auth;
}

export async function payCircleFee(): Promise<string> {
  const pi = await loadPi();
  return new Promise<string>((resolve, reject) => {
    pi.createPayment(
      { amount: CIRCLE_FEE, memo: "Colo: start a savings circle", metadata: { kind: "circle_fee" } },
      {
        onReadyForServerApproval: (paymentId) => {
          post("/api/payments", { action: "approve", paymentId }).catch(reject);
        },
        onReadyForServerCompletion: (paymentId, txid) => {
          post("/api/payments", { action: "complete", paymentId, txid }).then(() => resolve(paymentId), reject);
        },
        onCancel: () => reject(new Error("Payment cancelled")),
        onError: (error) => reject(error),
      },
    );
  });
}
