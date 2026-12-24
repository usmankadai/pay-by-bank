import { demoBanks } from "@/config/demoBanks";
import type { Payment } from "./payment";
import type { PaymentProvider } from "./paymentProvider";
import type { PaymentStatus } from "./status";

// The visitor's choice on the demo bank page is saved with the payment. Until
// they choose, the bank has nothing to tell us.
async function askTheBank(payment: Payment): Promise<PaymentStatus> {
  return payment.demoOutcome ?? "created";
}

export const demoProvider: PaymentProvider = {
  async listBanks() {
    return demoBanks;
  },

  async startAuthorisation(payment, bankId) {
    if (!demoBanks.some((bank) => bank.id === bankId)) throw new Error("Unknown bank");
    return { redirectUrl: `/demo-bank/${payment.id}` };
  },

  // The address the customer comes back on is ignored, because anyone can edit
  // it. We ask the bank instead.
  async completeAuthorisation(payment) {
    return askTheBank(payment);
  },

  getStatus: askTheBank,
};
