import { z } from "zod";

// The payments made in one browser, newest first. They are kept in a cookie as
// "id.id.id", so each visitor to the demo shop sees only their own.

// A cookie has room for about 4,000 characters, and an ID is 36.
const mostPayments = 20;

const idSchema = z.uuid();

// Anyone can change their own cookies, so anything that is not an ID is dropped.
export function readPaymentIds(cookie = ""): string[] {
  return cookie
    .split(".")
    .filter((id) => idSchema.safeParse(id).success)
    .slice(0, mostPayments);
}

export function addPaymentId(cookie: string | undefined, id: string): string {
  const others = readPaymentIds(cookie).filter((other) => other !== id);
  return [id, ...others].slice(0, mostPayments).join(".");
}
