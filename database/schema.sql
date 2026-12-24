-- The table that holds every payment. "pnpm db:setup" runs this file. It is safe
-- to run again: if the table is already there, nothing happens.

create table if not exists payments (
  id text primary key,
  product_id text not null,
  -- Whole pence, never decimals.
  amount_pence integer not null check (amount_pence > 0),
  payee text not null,
  reference text not null,
  -- Two payments must never share one, or the bank could mix them up.
  idempotency_id text not null unique,
  next_payment_id text not null unique,
  bank_id text,
  bank_name text,
  status text not null,
  -- Every status the payment has had, oldest first: [{ "status": ..., "at": ... }]
  -- It is kept on the same row, so a status and its history always change together.
  history jsonb not null,
  demo_outcome text,
  yapily_consent_id text,
  sent_to_yapily boolean not null default false,
  yapily_payment_id text,
  created_at timestamptz not null default now()
);
