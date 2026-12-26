import type { PaymentStore } from "@/payments/paymentStore";
import { isWaiting } from "./shopPayments";

// Demo mode only. Plays the part of the bank confirming a payment, because the
// demo bank never sends any news by itself. The next check then finds the answer.
export async function confirmDemoPayment(store: PaymentStore, id: string): Promise<void> {
  const payment = await store.get(id);
  // Pressing it twice, or in two tabs, must not change a payment that is settled.
  if (payment && isWaiting(payment.status)) await store.setDemoOutcome(id, "paid");
}
