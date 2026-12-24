import type { Payment } from "./payment";
import type { PaymentStore } from "./paymentStore";
import type { PaymentStatus } from "./status";

// Saves what we found out about a payment. "payment" is how it was before we asked.
//
// Two tabs can ask at the same time. If this one is not sure how the payment went,
// but the other has found out since, we keep the other one's answer.
export async function saveAnswer(
  store: PaymentStore,
  payment: Payment,
  status: PaymentStatus,
): Promise<void> {
  const isSure = status !== "checking" && status !== "created";
  const latest = await store.get(payment.id);
  if (isSure || latest?.status === payment.status) await store.setStatus(payment.id, status);
}
