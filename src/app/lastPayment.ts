import "server-only";
import { cookies } from "next/headers";

// Remembers the customer's latest payment, so that pressing "Pay by bank" again
// takes them back to it. See openPayment.ts.
const cookieName = "last-payment";

export async function getLastPayment() {
  return (await cookies()).get(cookieName)?.value;
}

export async function setLastPayment(paymentId: string) {
  // httpOnly means scripts in the browser cannot read it.
  (await cookies()).set(cookieName, paymentId, { httpOnly: true, sameSite: "lax" });
}

export async function forgetLastPayment() {
  (await cookies()).delete(cookieName);
}
