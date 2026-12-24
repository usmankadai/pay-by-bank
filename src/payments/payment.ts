import { randomInt, randomUUID } from "node:crypto";
import type { Product } from "@/config/products";
import { shop } from "@/config/shop";
import type { PaymentStatus, ResultStatus } from "./status";

export type StatusChange = {
  status: PaymentStatus;
  // When it changed, as an ISO date in UTC.
  at: string;
};

export type Payment = {
  id: string;
  productId: string;
  // Copied from the product, so an old payment stays correct if the price changes.
  amountPence: number;
  payee: string;
  // What the customer and the shop both see, such as LH-204816.
  reference: string;
  // Sent to Yapily with every try of this payment, so it can only be taken once.
  idempotencyId: string;
  // The ID of the payment to make if this one does not go through and the
  // customer tries again. See tryAgain.ts.
  nextPaymentId: string;
  // The name is saved too, so we can show it without asking for the list again.
  bank: { id: string; name: string } | null;
  status: PaymentStatus;
  // Every status this payment has had, oldest first.
  history: StatusChange[];
  // Demo mode only: what the visitor told the made-up bank to do.
  demoOutcome: ResultStatus | null;
  // Sandbox mode only. The consent is the customer's permission to pay.
  yapilyConsentId: string | null;
  // Saved just before we send the payment, so we never send it twice.
  sentToYapily: boolean;
  // Yapily's own ID for the payment, once it has answered.
  yapilyPaymentId: string | null;
};

// Takes only the product and an ID, so there is no way to pass in an amount,
// payee or reference that came from the browser.
export function newPayment(product: Product, id: string): Payment {
  return {
    id,
    productId: product.id,
    amountPence: product.pricePence,
    payee: shop.payee,
    // Yapily allows fewer than 18 characters.
    reference: `LH-${randomInt(100_000, 1_000_000)}`,
    // Yapily allows 35 letters and numbers. A UUID without its dashes is 32.
    idempotencyId: randomUUID().replaceAll("-", ""),
    nextPaymentId: randomUUID(),
    bank: null,
    status: "created",
    history: [{ status: "created", at: new Date().toISOString() }],
    demoOutcome: null,
    yapilyConsentId: null,
    sentToYapily: false,
    yapilyPaymentId: null,
  };
}
