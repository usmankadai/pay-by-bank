import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import { walnutDeskLamp } from "@/config/products";
import { paymentStore } from "@/payments/currentStore";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";

export const metadata: Metadata = { title: "Demo bank" };

// A stand-in until the demo bank is built.
export default async function DemoBankPage({ params }: PageProps<"/demo-bank/[paymentId]">) {
  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();

  return (
    <CheckoutLayout product={walnutDeskLamp} light="on" order={payment}>
      <StepHeading>{payment.bank?.name}</StepHeading>
      <p>This is where the demo bank goes. It is not built yet.</p>
    </CheckoutLayout>
  );
}
