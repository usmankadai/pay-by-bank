import type { Payment } from "./payment";
import type { PaymentStore } from "./paymentStore";

// Keeps payments in memory, for local development and tests. They are lost when
// the server stops.
export function createMemoryPaymentStore(): PaymentStore {
  const payments = new Map<string, Payment>();

  function find(id: string): Payment {
    const payment = payments.get(id);
    if (!payment) throw new Error("Payment not found");
    return payment;
  }

  function change(id: string, changes: Partial<Payment>): Payment {
    const changed = { ...find(id), ...changes };
    payments.set(id, changed);
    return structuredClone(changed);
  }

  // Payments are copied on the way in and out, as they would be with a real
  // database. Otherwise changing one elsewhere would change the saved one too.
  return {
    async createOnce(payment) {
      if (!payments.has(payment.id)) payments.set(payment.id, structuredClone(payment));
      return structuredClone(find(payment.id));
    },

    async get(id) {
      return structuredClone(payments.get(id) ?? null);
    },

    async setBank(id, bankId) {
      return change(id, { bankId });
    },

    async setStatus(id, status) {
      const payment = find(id);
      // Checking again and getting the same answer is not a change.
      if (payment.status === status) return structuredClone(payment);

      const at = new Date().toISOString();
      return change(id, { status, history: [...payment.history, { status, at }] });
    },

    async setDemoOutcome(id, demoOutcome) {
      return change(id, { demoOutcome });
    },
  };
}
