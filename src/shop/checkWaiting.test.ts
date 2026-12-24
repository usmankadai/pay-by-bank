import { randomUUID } from "node:crypto";
import { expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { demoProvider } from "@/payments/demoProvider";
import { createMemoryPaymentStore } from "@/payments/memoryPaymentStore";
import { newPayment } from "@/payments/payment";
import type { ResultStatus } from "@/payments/status";
import { checkWaiting } from "./checkWaiting";
import { confirmDemoPayment } from "./confirmDemoPayment";

const store = createMemoryPaymentStore();

async function pay(status: ResultStatus) {
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  await store.setDemoOutcome(id, status);
  await store.setStatus(id, status);
  return id;
}

test("only asks about payments that are waiting", async () => {
  const ids = [await pay("pending"), await pay("checking"), await pay("paid")];
  const getStatus = vi.fn(demoProvider.getStatus);
  await checkWaiting(store, { ...demoProvider, getStatus }, ids);
  expect(getStatus.mock.calls.map(([payment]) => payment.id)).toEqual(ids.slice(0, 2));
});

test.each(["pending", "checking"] as const)("the demo bank can confirm a %s payment", async (status) => {
  const id = await pay(status);
  await confirmDemoPayment(store, id);
  await checkWaiting(store, demoProvider, [id]);

  const payment = await store.get(id);
  expect(payment?.history.map((change) => change.status)).toEqual(["created", status, "paid"]);
});

test.each(["declined", "cancelled", "expired"] as const)(
  "the demo bank cannot confirm a %s payment",
  async (status) => {
    const id = await pay(status);
    const before = await store.get(id);
    await confirmDemoPayment(store, id);
    await checkWaiting(store, demoProvider, [id]);
    expect(await store.get(id)).toEqual(before);
  },
);
