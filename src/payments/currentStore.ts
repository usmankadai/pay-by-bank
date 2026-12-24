import "server-only";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import type { PaymentStore } from "./paymentStore";

// Next.js can load this file more than once while the server runs, and each copy
// would start with no payments. Keeping the store on globalThis gives every copy
// the same one.
const shared = globalThis as typeof globalThis & { paymentStore?: PaymentStore };

export const paymentStore = (shared.paymentStore ??= createMemoryPaymentStore());
