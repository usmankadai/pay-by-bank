import { expect, test } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { newPayment } from "./payment";

test("takes the amount from the product and starts as created", () => {
  const payment = newPayment(walnutDeskLamp);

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
  const { reference, idempotencyId } = newPayment(walnutDeskLamp);

  expect(reference).toMatch(/^LH-\d{6}$/);
  expect(reference.length).toBeLessThan(18);
  expect(idempotencyId).toMatch(/^[a-z0-9]{1,35}$/i);
});

test("gives every payment its own IDs", () => {
  const first = newPayment(walnutDeskLamp);
  const second = newPayment(walnutDeskLamp);

  expect(first.id).not.toBe(second.id);
  expect(first.idempotencyId).not.toBe(second.idempotencyId);
});
