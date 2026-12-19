import { PI_LABEL } from "./config";

export const formatPi = (amount: number) =>
  `${amount.toLocaleString("en", { maximumFractionDigits: 7 })} ${PI_LABEL}`;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));

export const shortAddress = (address: string) => `${address.slice(0, 5)}…${address.slice(-5)}`;

export const frequencyLabel = (days: number) => (days === 7 ? "Weekly" : days === 14 ? "Every 2 weeks" : "Monthly");

export const daysUntil = (iso: string, now: number) => Math.ceil((new Date(iso).getTime() - now) / 86_400_000);
