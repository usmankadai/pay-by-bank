import { z } from "zod";
import type { Product } from "@/config/products";
import { newPayment, type Payment } from "./payment";
import type { PaymentStore } from "./paymentStore";
import type { PaymentStatus } from "./status";

// Everything we accept from the form. Anything else in it is ignored.
const formSchema = z.object({ paymentId: z.uuid() });

// Not finished yet, so the customer could still be charged for it.
const stillOpen: PaymentStatus[] = ["created", "pending", "checking"];

// Finds or creates the payment when "Pay by bank" is pressed. A customer must not
// end up with two payments by accident, so there are two checks:
//
// 1. lastPaymentId comes from their cookie. If that payment is still open, they
//    go back to it. This covers refreshing, going back and using two tabs.
// 2. The product page is given a new ID each time it loads. Pressing the button
//    twice sends the same ID twice, which makes one payment.
export async function openPayment(
  store: PaymentStore,
  product: Product,
  form: FormData,
  lastPaymentId?: string,
): Promise<Payment> {
  const { paymentId } = formSchema.parse(Object.fromEntries(form));

  const last = lastPaymentId ? await store.get(lastPaymentId) : null;
  if (last && last.productId === product.id && stillOpen.includes(last.status)) return last;

  return store.createOnce(newPayment(product, paymentId));
}
