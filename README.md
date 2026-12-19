<p align="center"><img src="brand/colo-icon-1024.png" width="96" alt="Colo"></p>

# Colo

**Savings circles (ajo, esusu) on the Pi Network where nobody holds the pot, not even the app.**

Almost every Nigerian has an ajo story. Sometimes the weekly contributions paid someone's rent or school fees. Sometimes the collector stopped picking calls the week it was your turn. Colo keeps the tradition and removes the trust problem: members pay each round's collector **directly, wallet to wallet in Pi**, and Colo confirms every payment on the Pi blockchain and gives each member a public on-time score.

**Live (Pi Testnet): [colo-ten.vercel.app](https://colo-ten.vercel.app)**. Open it in Pi Browser to sign in with Pi.

> Built for the **Pi Next** hackathon. This app works on the Pi Network; Colo is independent and not made by Pi Network.

## How it works

1. **Start a circle.** Choose the contribution, how often (weekly, every 2 weeks, monthly), how many people, and whether the order is a random draw or join order. Starting a circle costs a small Pi fee, paid through Pi's in-app payments.
2. **Invite people.** Share the link on WhatsApp or Pi chat. The circle starts when it's full, and Colo draws the order if you chose random.
3. **Pay each other.** Each round, Colo tells every member exactly who to pay, how much and by when. Members send Pi from their own Pi Wallet to that round's collector.
4. **Colo checks the chain.** Colo reads the Pi blockchain (Horizon API) for a payment from each member's wallet to the collector's wallet, of at least the contribution, after the round opened. Each transaction can count once. Payments are marked on time or late, and everyone's on-time score updates.

## Why it's non-custodial

Pi's app-to-user payouts are limited on mainnet, but more importantly, an app holding everyone's pot recreates the exact problem ajo members fear. Colo never receives contributions, so there is no pot to run away with. Its only in-app payment is the start fee, handled with Pi's standard user-to-app flow (server approval and completion).

## Tech

- Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript
- Pi SDK 2.0 (`Pi.authenticate` with `username`, `payments`, `wallet_address`; `Pi.createPayment`)
- Pi Platform API (`/v2/me` to verify sign-in; `/v2/payments/{id}/approve` and `/complete` for the fee)
- Pi blockchain Horizon API (`api.testnet.minepi.com` / `api.mainnet.minepi.com`) to confirm contributions
- Postgres: [Neon](https://neon.tech) in production, embedded [PGlite](https://pglite.dev) for local development
- Signed, partitioned session cookie so sign-in works inside Pi Browser's frame

## How to run

Needs Node 22.12+ and pnpm.

```bash
git clone https://github.com/EverbestDev/colo && cd colo
pnpm install
cp .env.example .env.local   # then fill it in (see below)
pnpm dev                     # http://localhost:3000
```

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_PI_NETWORK` | `testnet` while building, `mainnet` for the live app |
| `NEXT_PUBLIC_PI_SANDBOX` | `true` when testing in the Pi Developer Sandbox |
| `NEXT_PUBLIC_CIRCLE_FEE` | Pi fee to start a circle (default `0.1`) |
| `PI_API_KEY` | Server-only key from the Pi Developer Console |
| `SESSION_SECRET` | Any random string of 32+ characters |
| `DATABASE_URL` | Postgres URL; leave empty locally to use the embedded database |
| `PI_VALIDATION_KEY` | Domain verification key from the Pi Developer Console |
| `ALLOW_MOCK_LOGIN` | `1` to enable a test login outside Pi Browser (development only, ignored in production) |

To test real Pi sign-in, register the app in the [Pi Developer Console](https://developers.minepi.com), set its Development URL to your local server (or an HTTPS tunnel), and open it from the console's Sandbox.

## Project layout

```
src/app/page.tsx                 Landing page
src/app/signin, onboarding       Pi sign-in and wallet setup
src/app/(app)/home, new, profile App: dashboard, start a circle, profile
src/app/(app)/c/[code]           Circle page and invite view
src/app/(legal)                  Privacy Policy and Terms
src/app/api                      Sign-in, wallet, circles, payments
src/lib/circles.ts               Rounds, joining, order draw, on-chain verification, on-time score
src/lib/horizon.ts               Pi blockchain reads
src/lib/pi-server.ts             Pi Platform API client
```

## Status

| | |
|---|---|
| Pi sign-in (verified server-side with `/v2/me`) | Working in the Pi Sandbox |
| Circles: create, invite, join, random draw, rounds, schedule | Working |
| On-chain confirmation of member payments | Working against Pi Testnet; live transfer test pending |
| Start fee via Pi payments | Built; Sandbox test pending |
| Mainnet listing | Pending |

## Licence

MIT
