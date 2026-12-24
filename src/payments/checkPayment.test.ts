import { randomUUID } from "node:crypto";
import { afterEach, expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { checkPayment } from "./checkPayment";
import { demoProvider } from "./demoProvider";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";
import type { PaymentStatus } from "./status";

afterEach(() => {
  vi.restoreAllMocks();
});

async function setUp(status: PaymentStatus) {
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  await store.setStatus(id, status);
  return { store, id };
}

const says = (status: PaymentStatus) => ({ ...demoProvider, getStatus: vi.fn(async () => status) });

test.each(["pending", "checking"] as const)("saves the news when it was %s", async (status) => {
  const { store, id } = await setUp(status);
  await checkPayment(store, says("paid"), id);
  expect((await store.get(id))?.status).toBe("paid");
});

test("does not add to the history when nothing changed", async () => {
  const { store, id } = await setUp("pending");
  await checkPayment(store, says("pending"), id);
  expect((await store.get(id))?.history).toHaveLength(2);
});

test("says checking, never declined, when we cannot find out", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const { store, id } = await setUp("pending");
  const broken = { ...demoProvider, getStatus: () => Promise.reject(new Error("secret-token")) };

  await checkPayment(store, broken, id);
  expect((await store.get(id))?.status).toBe("checking");
  expect(JSON.stringify(log.mock.calls)).not.toContain("secret-token");
});

test("never goes back to created, which would let them pay twice", async () => {
  const { store, id } = await setUp("checking");
  await checkPayment(store, says("created"), id);
  expect((await store.get(id))?.status).toBe("checking");
});

test.each(["created", "paid", "declined", "cancelled", "expired"] as const)(
  "does not ask when it is %s",
  async (status) => {
    const { store, id } = await setUp(status);
    const provider = says("pending");
    await checkPayment(store, provider, id);
    expect(provider.getStatus).not.toHaveBeenCalled();
  },
);
