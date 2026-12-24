import { notFound, redirect } from "next/navigation";
import { StepHeading } from "@/components/StepHeading/StepHeading";
import { walnutDeskLamp } from "@/config/products";
import { paymentStore } from "@/payments/currentStore";
import { CheckoutLayout } from "@/templates/CheckoutLayout/CheckoutLayout";
import { stepTitle } from "../stepTitle";

export const generateMetadata = stepTitle("Check your payment");

// A stand-in until this step is built. It shows that the bank was saved.
export default async function ReviewPage({ params }: PageProps<"/pay/[paymentId]/review">) {
  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();
  if (!payment.bankId) redirect(`/pay/${payment.id}/bank`);

  return (
    <CheckoutLayout product={walnutDeskLamp} light="on" order={payment}>
      <StepHeading>Check your payment</StepHeading>
      <p>Your bank is saved as {payment.bankId}. This step is not built yet.</p>
    </CheckoutLayout>
  );
}
