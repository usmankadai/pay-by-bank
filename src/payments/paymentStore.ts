import type { Payment } from "./payment";
import type { PaymentStatus, ResultStatus } from "./status";

// Where payments are saved. The rest of the app only knows about this, so the
// database can be added later without changing any screen.
//
// The three "set" functions return the payment as it is after the change, and
// throw an error if there is no such payment.
export interface PaymentStore {
  // Saves the payment, unless there is already one with the same ID. Either way
  // it returns the saved one, so doing it twice never makes a second payment.
  createOnce(payment: Payment): Promise<Payment>;
  get(id: string): Promise<Payment | null>;
  setBank(id: string, bank: { id: string; name: string }): Promise<Payment>;
  setStatus(id: string, status: PaymentStatus): Promise<Payment>;
  setDemoOutcome(id: string, outcome: ResultStatus): Promise<Payment>;
}
