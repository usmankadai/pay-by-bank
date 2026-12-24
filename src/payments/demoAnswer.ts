import { z } from "zod";
import type { PaymentStore } from "./paymentStore";

const formSchema = z.object({
  outcome: z.enum(["paid", "pending", "checking", "declined", "cancelled", "expired"]),
});

// Demo mode only. Saves what the visitor told the demo bank to do, then sends
// them back to the shop the way a real bank would.
export async function saveDemoAnswer(
  store: PaymentStore,
  paymentId: string,
  form: FormData,
): Promise<string> {
  const { outcome } = formSchema.parse(Object.fromEntries(form));

  const payment = await store.get(paymentId);
  if (!payment) throw new Error("Payment not found");

  // The shop already has an answer, so going back cannot change it.
  if (payment.status !== "created") return `/pay/${payment.id}`;
  if (!payment.bank) return `/pay/${payment.id}/bank`;

  await store.setDemoOutcome(payment.id, outcome);
  // The address says which payment this is, but never how it went.
  return `/pay/callback?payment=${payment.id}`;
}
