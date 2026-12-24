import { checkPayment } from "@/payments/checkPayment";
import type { PaymentProvider } from "@/payments/paymentProvider";
import type { PaymentStore } from "@/payments/paymentStore";
import { isWaiting } from "./shopPayments";

// Asks for news of every payment that is still waiting, and saves it.
export async function checkWaiting(
  store: PaymentStore,
  provider: PaymentProvider,
  ids: string[],
): Promise<void> {
  const waiting = (await store.getMany(ids)).filter(({ status }) => isWaiting(status));
  await Promise.all(waiting.map(({ id }) => checkPayment(store, provider, id)));
}
