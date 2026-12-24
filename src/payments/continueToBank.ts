import type { PaymentProvider } from "./paymentProvider";
import type { PaymentStore } from "./paymentStore";

// Asks the customer's bank to start the payment, and returns the address to send
// them to. No money moves until they approve it there.
export async function continueToBank(
  store: PaymentStore,
  provider: PaymentProvider,
  paymentId: string,
): Promise<string> {
  const payment = await store.get(paymentId);
  if (!payment) throw new Error("Payment not found");

  // The bank already has this payment, so asking again could take it twice.
  if (payment.status !== "created") return `/pay/${payment.id}`;
  if (!payment.bank) return `/pay/${payment.id}/bank`;

  const { redirectUrl } = await provider.startAuthorisation(payment, payment.bank.id);
  return redirectUrl;
}
