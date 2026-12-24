"use server";

import { redirect } from "next/navigation";
import { walnutDeskLamp } from "@/config/products";
import { paymentStore } from "@/payments/currentStore";
import { openPayment } from "@/payments/openPayment";
import { getLastPayment, setLastPayment } from "./lastPayment";

export async function payByBank(form: FormData) {
  const payment = await openPayment(paymentStore, walnutDeskLamp, form, await getLastPayment());
  await setLastPayment(payment.id);
  redirect(`/pay/${payment.id}/bank`);
}
