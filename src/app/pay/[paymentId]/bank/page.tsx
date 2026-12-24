import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { walnutDeskLamp } from "@/config/products";
import { paymentStore } from "@/payments/currentStore";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";

export const metadata: Metadata = { title: "Choose your bank" };

// A stand-in until the bank list is built. It shows that the payment was saved.
export default async function BankPage({ params }: PageProps<"/pay/[paymentId]/bank">) {
  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();

  return (
    <CheckoutLayout product={walnutDeskLamp} light="on" order={payment}>
      <h1>Choose your bank</h1>
      <p>This step is not built yet.</p>
    </CheckoutLayout>
  );
}
