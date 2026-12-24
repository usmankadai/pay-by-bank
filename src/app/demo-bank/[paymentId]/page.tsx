import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { demoBanks } from "@/config/demoBanks";
import { walnutDeskLamp } from "@/config/products";
import { mode } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { DemoBankScreen } from "@/screens/DemoBankScreen/DemoBankScreen";

export const metadata: Metadata = { title: "Approve this payment" };

export default async function DemoBankPage({ params }: PageProps<"/demo-bank/[paymentId]">) {
  // In sandbox mode the customer approves the payment at a bank from Yapily.
  if (mode !== "demo") notFound();

  const { paymentId } = await params;
  const payment = await paymentStore.get(paymentId);
  if (!payment) notFound();

  // The shop already has an answer, so show how it went instead.
  if (payment.status !== "created") redirect(`/pay/${payment.id}`);

  const bank = demoBanks.find((option) => option.id === payment.bank?.id);
  if (!bank) redirect(`/pay/${payment.id}/bank`);

  return (
    <DemoBankScreen
      product={walnutDeskLamp}
      payment={payment}
      bank={bank}
      answerUrl={`/demo-bank/${payment.id}/answer`}
    />
  );
}
