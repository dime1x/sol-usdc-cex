# SOL/USDC CEX — Phase 1 Foundation

A development scaffold for a centralized SOL/USDC spot exchange. This first phase provides a React trading terminal, a Cloudflare Worker API skeleton, and a relational schema draft.

## Important safety boundary

This is **not a production exchange** and does not custody assets, sign transactions, accept deposits, or execute real trades. The order book and balances shown in the web UI are demo fixtures. Do not accept customer funds or expose this service as a live exchange. Real-money launch requires a custody provider, legal/regulatory review, security assessment, robust ledger implementation, reconciliation, and operational controls.

## Stack

- React + Vite + TypeScript frontend
- Cloudflare Workers API (TypeScript)
- Cloudflare Pages-ready static frontend
- PostgreSQL schema draft in `db/migrations`
- Solana Devnet configuration placeholder

## Requirements

- Node.js 20+
- npm 10+
- Cloudflare account for deployment

## Local development

```bash
npm install
npm run dev:web
```

In another terminal:

```bash
npm run dev:worker
```

Frontend defaults to `http://localhost:5173`; Worker defaults to `http://localhost:8787`.

## Build

```bash
npm run build:web
```

## Deploy Worker

```bash
cd apps/worker
npx wrangler login
npm run deploy
```

## Deploy frontend to Cloudflare Pages

Build with `npm run build:web`, then create a Pages project pointing to this repository with:

- Build command: `npm run build:web`
- Build output directory: `apps/web/dist`

Set `VITE_API_BASE_URL` to the deployed Worker URL in Pages environment variables.

## Phase 1 scope

- Exchange dashboard layout
- SOL/USDC market header
- Demo order book and recent trades
- Demo limit/market order form (UI only; submit is intentionally disabled)
- Worker health and market metadata endpoints
- Initial PostgreSQL schema draft

## Next phases

1. Implement authentication and account lifecycle.
2. Implement a tested double-entry ledger with atomic reservations.
3. Implement deterministic matching and idempotent order processing.
4. Add Devnet deposit detection and custody-provider sandbox integration.
5. Add withdrawal approval, reconciliation, audit logging, and operational controls.

Never put custody API secrets, private keys, seed phrases, or signing credentials in frontend code, GitHub, or plaintext environment files.
