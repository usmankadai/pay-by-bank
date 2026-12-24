import type { Payment } from "./payment";
import type { PaymentStatus, ResultStatus } from "./status";

// Where payments are saved. The rest of the app only knows about this, so the
// database can be added later without changing any screen.
//
// The three "set" functions return the payment as it is after the change, and
// throw an error if there is no such payment.
export interface PaymentStore {
  create(payment: Payment): Promise<void>;
  get(id: string): Promise<Payment | null>;
  setBank(id: string, bankId: string): Promise<Payment>;
  setStatus(id: string, status: PaymentStatus): Promise<Payment>;
  setDemoOutcome(id: string, outcome: ResultStatus): Promise<Payment>;
}
