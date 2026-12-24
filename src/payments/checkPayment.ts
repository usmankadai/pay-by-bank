import type { PaymentProvider } from "./paymentProvider";
import type { PaymentStore } from "./paymentStore";
import { saveAnswer } from "./saveAnswer";
import type { PaymentStatus } from "./status";

// Asks for the latest status of a payment we are waiting for, and saves it.
export async function checkPayment(
  store: PaymentStore,
  provider: PaymentProvider,
  paymentId: string,
): Promise<void> {
  const payment = await store.get(paymentId);
  if (!payment) throw new Error("Payment not found");
  if (payment.status !== "pending" && payment.status !== "checking") return;

  let status: PaymentStatus;
  try {
    status = await provider.getStatus(payment);
  } catch {
    // We do not know, so we must not say that it failed. The error itself is not
    // logged, in case it holds a token or account details.
    console.error("Could not check a payment");
    status = "checking";
  }

  // "created" would let the customer pay for this order again, which is not safe
  // once their bank may have it.
  if (status !== "created") await saveAnswer(store, payment, status);
}
