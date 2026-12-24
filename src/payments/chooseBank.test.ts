import { randomUUID } from "node:crypto";
import { afterEach, expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { chooseBank, loadBanks } from "./chooseBank";
import { demoProvider } from "./demoProvider";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";

const brokenProvider = {
  ...demoProvider,
  listBanks: () => Promise.reject(new Error("secret-key was refused")),
};

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function setUp() {
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  return { store, id };
}

function formFor(bankId: string) {
  const form = new FormData();
  form.set("bankId", bankId);
  return form;
}

test("saves the bank and moves on to the review", async () => {
  const { store, id } = await setUp();

  expect(await chooseBank(store, demoProvider, id, formFor("beacon"))).toBe(`/pay/${id}/review`);
  expect((await store.get(id))?.bank).toEqual({ id: "beacon", name: "Beacon" });
});

test("lets the customer change their mind", async () => {
  const { store, id } = await setUp();
  await chooseBank(store, demoProvider, id, formFor("beacon"));
  await chooseBank(store, demoProvider, id, formFor("northwold"));

  expect((await store.get(id))?.bank?.id).toBe("northwold");
});

test("does not change the bank once the payment is with one", async () => {
  const { store, id } = await setUp();
  await store.setBank(id, { id: "beacon", name: "Beacon" });
  await store.setStatus(id, "pending");

  expect(await chooseBank(store, demoProvider, id, formFor("northwold"))).toBe(`/pay/${id}`);
  expect((await store.get(id))?.bank).toEqual({ id: "beacon", name: "Beacon" });
});

test.each(["", "not-a-bank"])("refuses a bank that is not on the list: %o", async (bankId) => {
  const { store, id } = await setUp();

  await expect(chooseBank(store, demoProvider, id, formFor(bankId))).rejects.toThrow();
  expect((await store.get(id))?.bank).toBeNull();
});

test("refuses a payment we do not know", async () => {
  const { store } = await setUp();
  await expect(chooseBank(store, demoProvider, "unknown", formFor("beacon"))).rejects.toThrow(
    "Payment not found",
  );
});

test("goes back to the bank page when the banks cannot be reached", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const { store, id } = await setUp();

  expect(await chooseBank(store, brokenProvider, id, formFor("beacon"))).toBe(`/pay/${id}/bank`);
  expect((await store.get(id))?.bank).toBeNull();
});

test("does not log what went wrong, only that it did", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});

  expect(await loadBanks(brokenProvider)).toBeNull();
  expect(log).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(log.mock.calls)).not.toContain("secret-key");
});

test("stops waiting after 10 seconds", async () => {
  vi.useFakeTimers();
  vi.spyOn(console, "error").mockImplementation(() => {});
  const neverAnswers = { ...demoProvider, listBanks: () => new Promise<never>(() => {}) };

  let banks: unknown = "still waiting";
  void loadBanks(neverAnswers).then((result) => (banks = result));

  await vi.advanceTimersByTimeAsync(9_900);
  expect(banks).toBe("still waiting");
  await vi.advanceTimersByTimeAsync(100);
  expect(banks).toBeNull();
});

test("does not leave the timer running once the banks arrive", async () => {
  vi.useFakeTimers();
  expect(await loadBanks(demoProvider)).toHaveLength(6);
  expect(vi.getTimerCount()).toBe(0);
});

test("treats an empty list as not being able to load the banks", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  expect(await loadBanks({ ...demoProvider, listBanks: async () => [] })).toBeNull();
});
