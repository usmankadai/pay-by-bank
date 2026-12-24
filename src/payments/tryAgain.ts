import type { Product } from "@/config/products";
import { newPayment, type Payment } from "./payment";
import type { PaymentStore } from "./paymentStore";
import type { PaymentStatus } from "./status";

// We know for certain that no money was taken.
const notPaid: PaymentStatus[] = ["declined", "cancelled", "expired"];

// Starts a new payment after one that did not go through, and returns it. If the
// customer could still be charged for the old one, it returns the old one.
//
// Every payment already holds the ID of the one that would come after it. So
// pressing the button twice, or in two tabs, finds the same new payment.
export async function tryAgain(
  store: PaymentStore,
  product: Product,
  paymentId: string,
): Promise<Payment> {
  const old = await store.get(paymentId);
  if (!old) throw new Error("Payment not found");
  if (!notPaid.includes(old.status)) return old;

  const next = await store.createOnce(newPayment(product, old.nextPaymentId));
  // Start with the same bank. They can still change it.
  if (next.status === "created" && !next.bank && old.bank) return store.setBank(next.id, old.bank);
  return next;
}
