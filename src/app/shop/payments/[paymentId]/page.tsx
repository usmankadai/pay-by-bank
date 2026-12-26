import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMyPaymentIds } from "@/app/lastPayment";
import { walnutDeskLamp } from "@/config/products";
import { mode } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { ShopPaymentScreen } from "@/screens/ShopPaymentScreen/ShopPaymentScreen";
import { listShopPayments } from "@/shop/shopPayments";
import { checkMyPayments, confirmMyPayment } from "../actions";

type Props = PageProps<"/shop/payments/[paymentId]">;

// Only finds the visitor's own payments.
async function findPayment({ params }: Props) {
  const { paymentId } = await params;
  const mine = (await getMyPaymentIds()).filter((id) => id === paymentId);
  const [payment] = await listShopPayments(paymentStore, mine);
  return payment;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const payment = await findPayment(props);
  return { title: payment ? `Payment ${payment.reference}` : "Payment not found" };
}

export default async function ShopPaymentPage(props: Props) {
  const payment = await findPayment(props);
  if (!payment) notFound();

  return (
    <ShopPaymentScreen
      product={walnutDeskLamp}
      payment={payment}
      customerUrl={`/pay/${payment.id}?view=shop`}
      now={new Date()}
      mode={mode}
      onCheck={checkMyPayments.bind(null, payment.id)}
      onConfirm={mode === "demo" ? confirmMyPayment.bind(null, payment.id) : undefined}
    />
  );
}
