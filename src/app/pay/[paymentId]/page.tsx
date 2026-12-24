import { notFound, redirect } from "next/navigation";
import { StatusBadge } from "@/components/StatusBadge/StatusBadge";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import { walnutDeskLamp } from "@/config/products";
import { paymentStore } from "@/payments/currentStore";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import { stepTitle } from "./stepTitle";

export const generateMetadata = stepTitle("Your payment");

// A stand-in until the six results are built. It shows that the status was saved.
export default async function ResultPage({ params }: PageProps<"/pay/[paymentId]">) {
  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();

  // Nothing has been approved yet, so carry on with the payment.
  if (payment.status === "created") redirect(`/pay/${payment.id}/review`);

  return (
    <CheckoutLayout product={walnutDeskLamp} light="dim" order={payment}>
      <StepHeading>Your payment</StepHeading>
      <p>
        <StatusBadge status={payment.status} />
      </p>
      <p>This page is not built yet.</p>
    </CheckoutLayout>
  );
}
