import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { newPayment } from "./payment";

test("takes the amount from the product and starts as created", () => {
  const payment = newPayment(walnutDeskLamp, randomUUID());

  expect(payment).toMatchObject({
    productId: "walnut-desk-lamp",
    amountPence: 6400,
    payee: "Lumen House Ltd",
    bankId: null,
    status: "created",
    demoOutcome: null,
  });
  expect(payment.history.map((change) => change.status)).toEqual(["created"]);
});

test("keeps to Yapily's limits", () => {
  const { reference, idempotencyId } = newPayment(walnutDeskLamp, randomUUID());

  expect(reference).toMatch(/^LH-\d{6}$/);
  expect(reference.length).toBeLessThan(18);
  expect(idempotencyId).toMatch(/^[a-z0-9]{1,35}$/i);
});

test("gives every payment its own idempotency ID", () => {
  const first = newPayment(walnutDeskLamp, randomUUID());
  const second = newPayment(walnutDeskLamp, randomUUID());

  expect(first.idempotencyId).not.toBe(second.idempotencyId);
});
