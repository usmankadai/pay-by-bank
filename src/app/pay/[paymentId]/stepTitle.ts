import type { Metadata } from "next";
import { paymentStore } from "@/payments/currentStore";
import type { Payment } from "@/payments/payment";

type StepProps = { params: Promise<{ paymentId: string }> };

// Makes the browser tab's title for a checkout step. Next.js ignores a title in
// this folder's not-found.tsx, so the step has to check for the order itself.
export function stepTitle(title: string | ((payment: Payment) => string)) {
  return async function generateMetadata({ params }: StepProps): Promise<Metadata> {
    const { paymentId } = await params;
    const payment = await paymentStore.get(paymentId);
    if (!payment) return { title: "Order not found" };
    return { title: typeof title === "string" ? title : title(payment) };
  };
}
