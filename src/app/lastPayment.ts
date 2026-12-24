import "server-only";
import { cookies } from "next/headers";
import { addPaymentId, readPaymentIds } from "@/shop/visitorPayments";

// Remembers the customer's latest payment, so that pressing "Pay by bank" again
// takes them back to it. See openPayment.ts.
const lastCookie = "last-payment";

// Remembers every payment made in this browser, for the shop's list of payments.
const allCookie = "my-payments";
const thirtyDays = 30 * 24 * 60 * 60;

// httpOnly means scripts in the browser cannot read it.
const options = { httpOnly: true, sameSite: "lax" } as const;

export async function getLastPayment() {
  return (await cookies()).get(lastCookie)?.value;
}

export async function setLastPayment(paymentId: string) {
  const jar = await cookies();
  jar.set(lastCookie, paymentId, options);
  jar.set(allCookie, addPaymentId(jar.get(allCookie)?.value, paymentId), {
    ...options,
    maxAge: thirtyDays,
  });
}

export async function forgetLastPayment() {
  (await cookies()).delete(lastCookie);
}

export async function getMyPaymentIds() {
  return readPaymentIds((await cookies()).get(allCookie)?.value);
}
