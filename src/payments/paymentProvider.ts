import type { Bank } from "./bank";
import type { Payment } from "./payment";
import type { PaymentStatus } from "./status";

// Whoever moves the money: the made-up banks in demo mode, or Yapily in sandbox
// mode. The screens never know which one they are talking to.
export interface PaymentProvider {
  listBanks(): Promise<Bank[]>;
  startAuthorisation(payment: Payment, bankId: string): Promise<{ redirectUrl: string }>;
  completeAuthorisation(payment: Payment, callback: URLSearchParams): Promise<PaymentStatus>;
  getStatus(payment: Payment): Promise<PaymentStatus>;
}
