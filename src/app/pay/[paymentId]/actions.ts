"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { forgetLastPayment, setLastPayment } from "@/app/lastPayment";
import { walnutDeskLamp } from "@/config/products";
import { checkPayment } from "@/payments/checkPayment";
import { paymentProvider } from "@/payments/currentProvider";
import { paymentStore } from "@/payments/currentStore";
import { tryAgain } from "@/payments/tryAgain";

export async function payAgain(paymentId: string) {
  const payment = await tryAgain(paymentStore, walnutDeskLamp, paymentId);
  await setLastPayment(payment.id);
  redirect(`/pay/${payment.id}/review`);
}

export async function changeBank(paymentId: string) {
  const payment = await tryAgain(paymentStore, walnutDeskLamp, paymentId);
  await setLastPayment(payment.id);
  redirect(`/pay/${payment.id}/bank`);
}

// Returns the time, so the customer can see that we did check.
export async function checkAgain(paymentId: string): Promise<string> {
  await checkPayment(paymentStore, paymentProvider, paymentId);
  // Shows the new status, if there is one.
  refresh();
  return new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/London" });
}

// Demo mode only. A real shop must never forget a payment that is still open.
export async function startDemoAgain() {
  await forgetLastPayment();
  redirect("/");
}
