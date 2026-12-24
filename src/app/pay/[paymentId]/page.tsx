import { notFound, redirect } from "next/navigation";
import { walnutDeskLamp } from "@/config/products";
import { mode } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { resultContent } from "@/screens/ResultScreen/resultContent";
import { ResultScreen } from "@/screens/ResultScreen/ResultScreen";
import { changeBank, checkAgain, payAgain, startDemoAgain } from "./actions";
import { stepTitle } from "./stepTitle";

export const generateMetadata = stepTitle(({ status, amountPence, bank }) =>
  status === "created" || !bank
    ? "Your payment"
    : resultContent(status, { amountPence, bankName: bank.name }).heading,
);

export default async function ResultPage({ params }: PageProps<"/pay/[paymentId]">) {
  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();

  // Nothing has been approved yet, so carry on with the payment.
  if (payment.status === "created" || !payment.bank) redirect(`/pay/${payment.id}/review`);

  return (
    <ResultScreen
      product={walnutDeskLamp}
      payment={payment}
      status={payment.status}
      bankName={payment.bank.name}
      mode={mode}
      onTryAgain={payAgain.bind(null, payment.id)}
      onUseDifferentBank={changeBank.bind(null, payment.id)}
      onCheckAgain={checkAgain.bind(null, payment.id)}
      onStartOver={mode === "demo" ? startDemoAgain : undefined}
    />
  );
}
