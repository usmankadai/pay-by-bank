"use server";

import { refresh } from "next/cache";
import { getMyPaymentIds } from "@/app/lastPayment";
import { mode, paymentProvider } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { checkWaiting } from "@/shop/checkWaiting";
import { confirmDemoPayment } from "@/shop/confirmDemoPayment";

// Anyone can call these with any ID, so both only touch the visitor's own payments.

// Checks one payment, or all of them. The page then shows any news.
export async function checkMyPayments(paymentId?: string) {
  const ids = await getMyPaymentIds();
  await checkWaiting(
    paymentStore,
    paymentProvider,
    paymentId ? ids.filter((id) => id === paymentId) : ids,
  );
  refresh();
}

export async function confirmMyPayment(paymentId: string) {
  if (mode !== "demo") throw new Error("Only the demo bank can be told what to do");
  if ((await getMyPaymentIds()).includes(paymentId)) {
    await confirmDemoPayment(paymentStore, paymentId);
  }
  await checkMyPayments(paymentId);
}
