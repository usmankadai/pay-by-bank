import type { Metadata } from "next";
import { getMyPaymentIds } from "@/app/lastPayment";
import { mode } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { ShopPaymentsScreen } from "@/screens/ShopPaymentsScreen/ShopPaymentsScreen";
import { listShopPayments, readFilter } from "@/shop/shopPayments";
import { checkMyPayments, confirmMyPayment } from "./actions";

export const metadata: Metadata = { title: "Payments" };

export default async function ShopPaymentsPage({ searchParams }: PageProps<"/shop/payments">) {
  const { show } = await searchParams;
  const payments = await listShopPayments(paymentStore, await getMyPaymentIds());

  return (
    <ShopPaymentsScreen
      payments={payments}
      filter={readFilter(show)}
      now={new Date()}
      mode={mode}
      onCheck={checkMyPayments.bind(null, undefined)}
      onConfirm={mode === "demo" ? confirmMyPayment : undefined}
    />
  );
}
