import { randomUUID } from "node:crypto";
import { afterEach, expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { demoProvider } from "./demoProvider";
import { finishPayment } from "./finishPayment";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";

afterEach(() => {
  vi.restoreAllMocks();
});

async function setUp() {
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  const completeAuthorisation = vi.fn(demoProvider.completeAuthorisation);
  return { store, id, provider: { ...demoProvider, completeAuthorisation }, completeAuthorisation };
}

test.each(["paid", "pending", "checking", "declined", "cancelled", "expired"] as const)(
  "saves %s when that is what the bank says",
  async (outcome) => {
    const { store, id, provider } = await setUp();
    await store.setDemoOutcome(id, outcome);

    const next = await finishPayment(store, provider, new URLSearchParams({ payment: id }));
    expect(next).toBe(`/pay/${id}`);
    expect((await store.get(id))?.status).toBe(outcome);
  },
);

test("does not believe an edited address", async () => {
  const { store, id, provider } = await setUp();
  await store.setDemoOutcome(id, "declined");

  await finishPayment(store, provider, new URLSearchParams({ payment: id, status: "paid" }));
  expect((await store.get(id))?.status).toBe("declined");
});

test("asks the bank once, however many times the address is opened", async () => {
  const { store, id, provider, completeAuthorisation } = await setUp();
  await store.setDemoOutcome(id, "pending");
  const callback = new URLSearchParams({ payment: id });

  await finishPayment(store, provider, callback);
  await finishPayment(store, provider, callback);

  expect(completeAuthorisation).toHaveBeenCalledTimes(1);
  expect((await store.get(id))?.history).toHaveLength(2);
});

test("says checking, never declined, when the connection is lost", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const { store, id } = await setUp();
  const broken = {
    ...demoProvider,
    completeAuthorisation: () => Promise.reject(new Error("consent-token timed out")),
  };

  await finishPayment(store, broken, new URLSearchParams({ payment: id }));
  expect((await store.get(id))?.status).toBe("checking");
  expect(JSON.stringify(log.mock.calls)).not.toContain("consent-token");
});

test.each(["", "payment=nope"])("goes to a page that is not found for %o", async (query) => {
  const { store, provider } = await setUp();
  expect(await finishPayment(store, provider, new URLSearchParams(query))).toBe("/pay/unknown");
});
