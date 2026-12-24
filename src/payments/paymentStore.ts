import type { Payment } from "./payment";
import type { PaymentStatus, ResultStatus } from "./status";

// Where payments are saved: in PostgreSQL, or in memory when there is no database.
// The rest of the app only knows about this, and never which one it is.
//
// The "set" functions return the payment as it is after the change. Everything but
// "createOnce" and the "get" functions throws an error if there is no such payment.
export interface PaymentStore {
  // Saves the payment, unless there is already one with the same ID. Either way
  // it returns the saved one, so doing it twice never makes a second payment.
  createOnce(payment: Payment): Promise<Payment>;
  get(id: string): Promise<Payment | null>;
  // Leaves out any it does not have. They can come back in any order.
  getMany(ids: string[]): Promise<Payment[]>;
  setBank(id: string, bank: { id: string; name: string }): Promise<Payment>;
  setStatus(id: string, status: PaymentStatus): Promise<Payment>;
  setDemoOutcome(id: string, outcome: ResultStatus): Promise<Payment>;

  // Sandbox mode only.
  // Throws an error if the payment has been sent, because its consent is used up.
  setYapilyConsentId(id: string, consentId: string): Promise<Payment>;
  // Call this just before sending a payment. It gives true the first time and false
  // ever after, even if two requests arrive together. Only send it after a true.
  //
  // It also changes the status to "checking". If the server stops halfway, that is
  // the truth: the payment may have gone through.
  markAsSent(id: string): Promise<boolean>;
  setYapilyPaymentId(id: string, yapilyPaymentId: string): Promise<Payment>;
}
