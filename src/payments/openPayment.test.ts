import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { openPayment } from "./openPayment";
import type { PaymentStatus } from "./status";

function formWith(fields: Record<string, string>) {
  const form = new FormData();
  for (const [name, value] of Object.entries(fields)) form.set(name, value);
  return form;
}

test("pressing Pay twice opens one payment", async () => {
  const store = createMemoryPaymentStore();
  const form = formWith({ paymentId: randomUUID() });

  const [first, second] = await Promise.all([
    openPayment(store, walnutDeskLamp, form),
    openPayment(store, walnutDeskLamp, form),
  ]);

  // The idempotency ID is random, so it only matches if this is the same payment.
  expect(second).toEqual(first);
  expect(await store.get(first.id)).toEqual(first);
});

test("ignores an amount, payee or reference sent by the browser", async () => {
  const payment = await openPayment(
    createMemoryPaymentStore(),
    walnutDeskLamp,
    formWith({ paymentId: randomUUID(), amountPence: "1", payee: "Someone", reference: "FREE" }),
  );

  expect(payment.amountPence).toBe(6400);
  expect(payment.payee).toBe("Lumen House Ltd");
  expect(payment.reference).toMatch(/^LH-/);
});

const badForms: Record<string, string>[] = [{}, { paymentId: "" }, { paymentId: "1" }];

test.each(badForms)(
  "refuses a form without a real payment ID: %o",
  async (fields) => {
    const store = createMemoryPaymentStore();
    await expect(openPayment(store, walnutDeskLamp, formWith(fields))).rejects.toThrow();
  },
);

async function payAgainAfter(status: PaymentStatus) {
  const store = createMemoryPaymentStore();
  const first = await openPayment(store, walnutDeskLamp, formWith({ paymentId: randomUUID() }));
  await store.setStatus(first.id, status);

  // Loading the product page again gives a new ID, but the cookie remembers the first.
  const again = formWith({ paymentId: randomUUID() });
  return { first, second: await openPayment(store, walnutDeskLamp, again, first.id) };
}

test.each(["created", "pending", "checking"] as const)(
  "goes back to the first payment while it is %s",
  async (status) => {
    const { first, second } = await payAgainAfter(status);
    expect(second.id).toBe(first.id);
  },
);

test.each(["paid", "declined", "cancelled", "expired"] as const)(
  "starts a new payment, with a new idempotency ID, once the first is %s",
  async (status) => {
    const { first, second } = await payAgainAfter(status);
    expect(second.id).not.toBe(first.id);
    expect(second.idempotencyId).not.toBe(first.idempotencyId);
  },
);

test("starts a new payment when the cookie is for one we do not know", async () => {
  const paymentId = randomUUID();
  const store = createMemoryPaymentStore();
  const payment = await openPayment(store, walnutDeskLamp, formWith({ paymentId }), "unknown");
  expect(payment.id).toBe(paymentId);
});
