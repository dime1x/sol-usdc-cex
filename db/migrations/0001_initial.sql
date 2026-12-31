-- PostgreSQL schema draft. This is a foundation only; do not use for real funds yet.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','locked','closed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE assets (
  symbol TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  decimals SMALLINT NOT NULL CHECK (decimals BETWEEN 0 AND 18),
  network TEXT NOT NULL,
  mint_address TEXT,
  enabled BOOLEAN NOT NULL DEFAULT false
);
INSERT INTO assets(symbol,name,decimals,network,mint_address,enabled) VALUES
('SOL','Solana',9,'solana-devnet',NULL,false),
('USDC','USD Coin',6,'solana-devnet','',false);

CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  asset_symbol TEXT NOT NULL REFERENCES assets(symbol),
  account_type TEXT NOT NULL CHECK (account_type IN ('user_available','user_locked','platform_fee','custody_clearing')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, asset_symbol, account_type)
);

-- Immutable journal. Amounts are integer base units, never floating point.
CREATE TABLE ledger_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key TEXT UNIQUE NOT NULL,
  reference_type TEXT NOT NULL,
  reference_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'posted' CHECK (status IN ('pending','posted','reversed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE ledger_entries (
  id BIGSERIAL PRIMARY KEY,
  transaction_id UUID NOT NULL REFERENCES ledger_transactions(id),
  account_id UUID NOT NULL REFERENCES accounts(id),
  asset_symbol TEXT NOT NULL REFERENCES assets(symbol),
  side TEXT NOT NULL CHECK (side IN ('debit','credit')),
  amount BIGINT NOT NULL CHECK (amount > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ledger_entries_account_idx ON ledger_entries(account_id, created_at DESC);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  market TEXT NOT NULL DEFAULT 'SOL/USDC',
  side TEXT NOT NULL CHECK (side IN ('buy','sell')),
  order_type TEXT NOT NULL CHECK (order_type IN ('limit','market')),
  price_atoms BIGINT,
  quantity_atoms BIGINT NOT NULL CHECK (quantity_atoms > 0),
  filled_atoms BIGINT NOT NULL DEFAULT 0 CHECK (filled_atoms >= 0),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','open','partially_filled','filled','cancelled','rejected')),
  client_order_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, client_order_id)
);
CREATE INDEX orders_book_idx ON orders(market, side, price_atoms, created_at) WHERE status IN ('open','partially_filled');

CREATE TABLE trades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market TEXT NOT NULL,
  maker_order_id UUID NOT NULL REFERENCES orders(id),
  taker_order_id UUID NOT NULL REFERENCES orders(id),
  price_atoms BIGINT NOT NULL CHECK (price_atoms > 0),
  quantity_atoms BIGINT NOT NULL CHECK (quantity_atoms > 0),
  fee_atoms BIGINT NOT NULL DEFAULT 0 CHECK (fee_atoms >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE deposits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  asset_symbol TEXT NOT NULL REFERENCES assets(symbol),
  network TEXT NOT NULL,
  tx_signature TEXT NOT NULL,
  destination_address TEXT NOT NULL,
  amount_atoms BIGINT NOT NULL CHECK (amount_atoms > 0),
  confirmations INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'detected' CHECK (status IN ('detected','confirming','credited','ignored','reversed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(network, tx_signature)
);

CREATE TABLE withdrawals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  asset_symbol TEXT NOT NULL REFERENCES assets(symbol),
  network TEXT NOT NULL,
  destination_address TEXT NOT NULL,
  amount_atoms BIGINT NOT NULL CHECK (amount_atoms > 0),
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','approved','broadcast','confirmed','rejected','failed')),
  provider_transaction_id TEXT,
  tx_signature TEXT,
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
