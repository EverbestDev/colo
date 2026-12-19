import "server-only";

type Row = Record<string, unknown>;
type Db = { query<T = Row>(text: string, params?: unknown[]): Promise<T[]> };

const SCHEMA = `
create table if not exists users (
  uid text primary key,
  username text not null,
  wallet text,
  created_at timestamptz not null default now()
);
create table if not exists circles (
  id serial primary key,
  code text not null unique,
  name text not null,
  creator_uid text not null references users(uid),
  amount numeric(20,7) not null,
  size int not null,
  period_days int not null,
  first_due timestamptz not null,
  order_mode text not null,
  status text not null default 'forming',
  fee_payment_id text,
  activated_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists members (
  circle_id int not null references circles(id),
  uid text not null references users(uid),
  position int,
  joined_at timestamptz not null default now(),
  primary key (circle_id, uid)
);
create table if not exists contributions (
  circle_id int not null references circles(id),
  round int not null,
  payer_uid text not null references users(uid),
  recipient_uid text not null references users(uid),
  amount numeric(20,7) not null,
  txid text not null unique,
  paid_at timestamptz not null,
  on_time boolean not null,
  primary key (circle_id, round, payer_uid)
);
create table if not exists payments (
  id text primary key,
  uid text not null,
  circle_code text,
  amount numeric(20,7) not null,
  status text not null,
  txid text,
  created_at timestamptz not null default now()
);
`;

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(url);
    for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await sql.query(stmt);
    return { query: async (text, params = []) => (await sql.query(text, params)) as never };
  }
  // Local development: embedded Postgres stored in .pglite
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = new PGlite(".pglite");
  await pg.exec(SCHEMA);
  return { query: async (text, params = []) => (await pg.query(text, params)).rows as never };
}

const globalDb = globalThis as unknown as { coloDb?: Promise<Db> };

export function db(): Promise<Db> {
  if (!globalDb.coloDb) {
    globalDb.coloDb = connect();
    globalDb.coloDb.catch(() => (globalDb.coloDb = undefined));
  }
  return globalDb.coloDb;
}
