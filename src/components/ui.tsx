import Link from "next/link";

const AVATAR_TONES = ["#0e9f6e", "#e07a4f", "#3b6fd8", "#9a5bd8", "#d4a017", "#d94f70", "#14808f", "#5a6b2f"];

function toneFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

export function Avatar({ name, size = 36, ring = false }: { name: string; size?: number; ring?: boolean }) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-bold text-white ${ring ? "ring-2 ring-white" : ""}`}
      style={{ width: size, height: size, background: toneFor(name), fontSize: size * 0.4 }}
      aria-hidden
    >
      {name.replace(/^@/, "").slice(0, 1).toUpperCase()}
    </span>
  );
}

export function AvatarStack({ names, max = 4, size = 28 }: { names: string[]; max?: number; size?: number }) {
  const shown = names.slice(0, max);
  return (
    <span className="flex items-center">
      {shown.map((n, i) => (
        <span key={n + i} className={i ? "-ml-2" : ""}>
          <Avatar name={n} size={size} ring />
        </span>
      ))}
      {names.length > max && (
        <span className="-ml-2 inline-grid place-items-center rounded-full bg-surface text-[11px] font-bold ring-2 ring-white" style={{ width: size, height: size }}>
          +{names.length - max}
        </span>
      )}
    </span>
  );
}

export function ProgressRing({ value, size = 64, stroke = 7, track = "rgba(255,255,255,0.18)", color = "#3ee09f", children }: {
  value: number;
  size?: number;
  stroke?: number;
  track?: string;
  color?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))}
          className="transition-[stroke-dashoffset] duration-700"
        />
      </svg>
      <span className="absolute text-center">{children}</span>
    </span>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2" aria-label="Colo home">
      <span className="relative grid size-9 place-items-center overflow-hidden rounded-[12px] bg-clay">
        <span className="absolute inset-x-2 top-[9px] h-[3px] rounded-full bg-white/90" />
        <span className="mt-1 size-4 rounded-full border-[3px] border-white" />
      </span>
      <span className="font-display text-[22px] tracking-tight">colo</span>
    </Link>
  );
}

const icon = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const HomeIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />
  </svg>
);
export const PlusIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const UserIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </svg>
);
export const ShieldIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);
export const ChainIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" />
    <path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
  </svg>
);
export const UsersIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
  </svg>
);
export const ArrowIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const CheckIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
export const CopyIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V5a1 1 0 0 1 1-1h10" />
  </svg>
);
export const ClockIcon = (p: { className?: string }) => (
  <svg {...icon} className={p.className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
