import { notFound, redirect } from "next/navigation";
import { walnutDeskLamp } from "@/config/products";
import { mode } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { ReviewScreen } from "@/screens/ReviewScreen/ReviewScreen";
import { stepTitle } from "../stepTitle";
import { goToBank } from "./actions";

export const generateMetadata = stepTitle("Check your payment");

export default async function ReviewPage({ params }: PageProps<"/pay/[paymentId]/review">) {
  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();

  // The bank already has this payment, so show how it went instead.
  if (payment.status !== "created") redirect(`/pay/${payment.id}`);
  if (!payment.bank) redirect(`/pay/${payment.id}/bank`);

  return (
    <ReviewScreen
      product={walnutDeskLamp}
      payment={payment}
      bankName={payment.bank.name}
      mode={mode}
      changeBankHref={`/pay/${payment.id}/bank`}
      onContinue={goToBank.bind(null, payment.id)}
    />
  );
}
