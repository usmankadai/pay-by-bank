import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";
import type { PaymentStatus } from "./status";
import { tryAgain } from "./tryAgain";

const beacon = { id: "beacon", name: "Beacon" };

async function setUp(status: PaymentStatus) {
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  await store.setBank(id, beacon);
  const old = await store.setStatus(id, status);
  return { store, old };
}

test.each(["declined", "cancelled", "expired"] as const)(
  "makes a new payment with the same bank after %s",
  async (status) => {
    const { store, old } = await setUp(status);
    const next = await tryAgain(store, walnutDeskLamp, old.id);

    expect(next).toMatchObject({ status: "created", bank: beacon, amountPence: 6400 });
    expect(next.id).not.toBe(old.id);
    // Yapily must see this as a new payment, not a repeat of the old one.
    expect(next.idempotencyId).not.toBe(old.idempotencyId);
    expect(await store.get(old.id)).toEqual(old);
  },
);

test.each(["created", "pending", "checking", "paid"] as const)(
  "does not make a new payment when the old one is %s",
  async (status) => {
    const { store, old } = await setUp(status);
    expect(await tryAgain(store, walnutDeskLamp, old.id)).toEqual(old);
    expect(await store.get(old.nextPaymentId)).toBeNull();
  },
);

test("pressing it twice makes one new payment", async () => {
  const { store, old } = await setUp("declined");
  const [first, second] = await Promise.all([
    tryAgain(store, walnutDeskLamp, old.id),
    tryAgain(store, walnutDeskLamp, old.id),
  ]);
  expect(second).toEqual(first);
});

test("pressing it again later finds the new payment as it is now", async () => {
  const { store, old } = await setUp("declined");
  const next = await tryAgain(store, walnutDeskLamp, old.id);
  await store.setStatus(next.id, "paid");
  expect(await tryAgain(store, walnutDeskLamp, old.id)).toMatchObject({
    id: next.id,
    status: "paid",
  });
});

test("keeps a bank they have changed since", async () => {
  const { store, old } = await setUp("declined");
  const next = await tryAgain(store, walnutDeskLamp, old.id);
  await store.setBank(next.id, { id: "northwold", name: "Northwold" });
  expect((await tryAgain(store, walnutDeskLamp, old.id)).bank?.id).toBe("northwold");
});

test("refuses a payment we do not know", async () => {
  const store = createMemoryPaymentStore();
  await expect(tryAgain(store, walnutDeskLamp, "unknown")).rejects.toThrow("Payment not found");
});
