import type { Payment } from "./payment";
import type { PaymentProvider } from "./paymentProvider";
import type { PaymentStore } from "./paymentStore";
import { saveAnswer } from "./saveAnswer";
import type { PaymentStatus } from "./status";

// Runs when the customer comes back from their bank, and returns the address of
// the page to show next. Anyone can edit the callback address, so it only tells
// us which payment to look up. The provider tells us how it went.
export async function finishPayment(
  store: PaymentStore,
  provider: PaymentProvider,
  callback: URLSearchParams,
): Promise<string> {
  const payment = await store.get(callback.get("payment") ?? "");
  // There is no such order, so this address shows "We can't find that order".
  if (!payment) return "/pay/unknown";

  // Once we have an answer, refreshing this address or going back to it must not
  // send the payment again.
  if (payment.status === "created") {
    await saveAnswer(store, payment, await askProvider(provider, payment, callback));
  }

  return `/pay/${payment.id}`;
}

async function askProvider(
  provider: PaymentProvider,
  payment: Payment,
  callback: URLSearchParams,
): Promise<PaymentStatus> {
  try {
    return await provider.completeAuthorisation(payment, callback);
  } catch {
    // The bank may have taken the payment before the connection was lost. We do
    // not know, so we must not say that it failed. The error itself is not logged,
    // in case it holds a token or account details.
    console.error("Could not find out how a payment went");
    return "checking";
  }
}
