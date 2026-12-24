import "server-only";
import { Pool } from "pg";
import { readDatabaseUrl } from "./databaseUrl";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import type { PaymentStore } from "./paymentStore";
import { createPostgresPaymentStore } from "./postgresPaymentStore";

// Uses the database when there is one, and memory when there is not.
function createStore(): PaymentStore {
  const connectionString = readDatabaseUrl(process.env);
  if (!connectionString) return createMemoryPaymentStore();

  // The pool keeps a few connections open and shares them between requests. The
  // times are in milliseconds, so a page never waits for a broken database for long.
  const pool = new Pool({
    connectionString,
    max: 5,
    connectionTimeoutMillis: 5_000,
    query_timeout: 10_000,
  });
  // Without this, the database closing an unused connection would stop the server.
  // The error is not logged, in case it holds the database's address or password.
  pool.on("error", () => console.error("Lost an unused connection to the database"));
  return createPostgresPaymentStore(pool);
}

// Next.js can load this file more than once while the server runs, and each copy
// would start with no payments. Keeping the store on globalThis gives every copy
// the same one.
const shared = globalThis as typeof globalThis & { paymentStore?: PaymentStore };

export const paymentStore = (shared.paymentStore ??= createStore());
