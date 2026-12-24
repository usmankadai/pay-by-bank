import type { Payment } from "./payment";
import type { PaymentStore } from "./paymentStore";
import type { PaymentStatus } from "./status";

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

  function changeStatus(id: string, status: PaymentStatus): Payment {
    const payment = find(id);
    // Checking again and getting the same answer is not a change.
    if (payment.status === status) return structuredClone(payment);

    const at = new Date().toISOString();
    return change(id, { status, history: [...payment.history, { status, at }] });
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

    async getMany(ids) {
      return structuredClone([...payments.values()].filter(({ id }) => ids.includes(id)));
    },

    async setBank(id, bank) {
      return change(id, { bank });
    },

    async setStatus(id, status) {
      return changeStatus(id, status);
    },

    async setDemoOutcome(id, demoOutcome) {
      return change(id, { demoOutcome });
    },

    async setYapilyConsentId(id, yapilyConsentId) {
      if (find(id).sentToYapily) throw new Error("Payment already sent");
      return change(id, { yapilyConsentId });
    },

    // Nothing here waits, so two requests cannot both find that it is not sent.
    async markAsSent(id) {
      if (find(id).sentToYapily) return false;
      change(id, { sentToYapily: true });
      changeStatus(id, "checking");
      return true;
    },

    async setYapilyPaymentId(id, yapilyPaymentId) {
      return change(id, { yapilyPaymentId });
    },
  };
}
