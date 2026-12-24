import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";

const beacon = { id: "beacon", name: "Beacon" };

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2027-01-04T14:32:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

async function storeWithPayment() {
  const store = createMemoryPaymentStore();
  const payment = newPayment(walnutDeskLamp, randomUUID());
  await store.createOnce(payment);
  return { store, payment };
}

test("gives back the payment it saved", async () => {
  const { store, payment } = await storeWithPayment();
  expect(await store.get(payment.id)).toEqual(payment);
});

test("has nothing for an ID it does not know", async () => {
  const { store } = await storeWithPayment();
  expect(await store.get("unknown")).toBeNull();
  await expect(store.setBank("unknown", beacon)).rejects.toThrow("Payment not found");
  await expect(store.setStatus("unknown", "paid")).rejects.toThrow("Payment not found");
  await expect(store.setDemoOutcome("unknown", "paid")).rejects.toThrow("Payment not found");
});

test("keeps the first payment when the same ID is saved again", async () => {
  const { store, payment } = await storeWithPayment();
  const second = { ...payment, reference: "LH-000000" };

  expect(await store.createOnce(second)).toEqual(payment);
  expect(await store.get(payment.id)).toEqual(payment);
});

test("saves the bank and the demo outcome without touching the rest", async () => {
  const { store, payment } = await storeWithPayment();
  await store.setBank(payment.id, beacon);
  await store.setDemoOutcome(payment.id, "declined");

  expect(await store.get(payment.id)).toEqual({
    ...payment,
    bank: beacon,
    demoOutcome: "declined",
  });
});

test("saves every status change with its time, even after paid", async () => {
  const { store, payment } = await storeWithPayment();

  vi.setSystemTime(new Date("2027-01-04T14:33:00Z"));
  await store.setStatus(payment.id, "paid");
  vi.setSystemTime(new Date("2027-01-04T14:40:00Z"));
  const changed = await store.setStatus(payment.id, "declined");

  expect(changed.status).toBe("declined");
  expect(changed.history).toEqual([
    { status: "created", at: "2027-01-04T14:32:00.000Z" },
    { status: "paid", at: "2027-01-04T14:33:00.000Z" },
    { status: "declined", at: "2027-01-04T14:40:00.000Z" },
  ]);
  expect(await store.get(payment.id)).toEqual(changed);
});

test("does not add to the history when the status is the same", async () => {
  const { store, payment } = await storeWithPayment();
  await store.setStatus(payment.id, "pending");
  const checkedAgain = await store.setStatus(payment.id, "pending");

  expect(checkedAgain.history).toHaveLength(2);
});

test("keeps its own copy, so changing one elsewhere does nothing", async () => {
  const { store, payment } = await storeWithPayment();
  payment.amountPence = 1;
  const copy = await store.get(payment.id);
  copy!.history.pop();

  const saved = await store.get(payment.id);
  expect(saved?.amountPence).toBe(6400);
  expect(saved?.history).toHaveLength(1);
});

test("only the first request may send a payment, even if two arrive together", async () => {
  const { store, payment } = await storeWithPayment();
  const answers = await Promise.all([store.markAsSent(payment.id), store.markAsSent(payment.id)]);

  expect(answers).toEqual([true, false]);
  expect(await store.get(payment.id)).toMatchObject({ sentToYapily: true, status: "checking" });
});

test("keeps the consent a payment was sent with", async () => {
  const { store, payment } = await storeWithPayment();
  await store.setYapilyConsentId(payment.id, "first");
  await store.setYapilyConsentId(payment.id, "second");
  await store.markAsSent(payment.id);

  await expect(store.setYapilyConsentId(payment.id, "third")).rejects.toThrow("already sent");
  expect((await store.get(payment.id))?.yapilyConsentId).toBe("second");
});
