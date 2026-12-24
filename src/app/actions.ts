"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { walnutDeskLamp } from "@/config/products";
import { paymentStore } from "@/payments/currentStore";
import { openPayment } from "@/payments/openPayment";

const lastPaymentCookie = "last-payment";

export async function payByBank(form: FormData) {
  const cookieStore = await cookies();
  const lastPaymentId = cookieStore.get(lastPaymentCookie)?.value;
  const payment = await openPayment(paymentStore, walnutDeskLamp, form, lastPaymentId);

  // httpOnly means scripts in the browser cannot read it.
  cookieStore.set(lastPaymentCookie, payment.id, { httpOnly: true, sameSite: "lax" });
  redirect(`/pay/${payment.id}/bank`);
}
