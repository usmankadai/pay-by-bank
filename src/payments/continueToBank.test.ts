import { randomUUID } from "node:crypto";
import { expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { continueToBank } from "./continueToBank";
import { demoProvider } from "./demoProvider";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";
import type { PaymentStatus } from "./status";

const beacon = { id: "beacon", name: "Beacon" };

async function setUp() {
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  const startAuthorisation = vi.fn(demoProvider.startAuthorisation);
  return { store, id, provider: { ...demoProvider, startAuthorisation }, startAuthorisation };
}

test("sends the customer to the bank they chose", async () => {
  const { store, id, provider, startAuthorisation } = await setUp();
  const payment = await store.setBank(id, beacon);

  expect(await continueToBank(store, provider, id)).toBe(`/demo-bank/${id}`);
  expect(startAuthorisation).toHaveBeenCalledExactlyOnceWith(payment, "beacon");
});

test("asks for a bank first if there is none", async () => {
  const { store, id, provider, startAuthorisation } = await setUp();

  expect(await continueToBank(store, provider, id)).toBe(`/pay/${id}/bank`);
  expect(startAuthorisation).not.toHaveBeenCalled();
});

test.each<PaymentStatus>(["pending", "checking", "paid", "declined", "cancelled", "expired"])(
  "does not ask the bank again once the payment is %s",
  async (status) => {
    const { store, id, provider, startAuthorisation } = await setUp();
    await store.setBank(id, beacon);
    await store.setStatus(id, status);

    expect(await continueToBank(store, provider, id)).toBe(`/pay/${id}`);
    expect(startAuthorisation).not.toHaveBeenCalled();
  },
);

test("refuses a payment we do not know", async () => {
  const { store, provider } = await setUp();
  await expect(continueToBank(store, provider, "unknown")).rejects.toThrow("Payment not found");
});
