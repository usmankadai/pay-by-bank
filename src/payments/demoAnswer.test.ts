import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { saveDemoAnswer } from "./demoAnswer";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";

async function setUp() {
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  await store.setBank(id, { id: "beacon", name: "Beacon" });
  return { store, id };
}

function formFor(outcome: string) {
  const form = new FormData();
  form.set("outcome", outcome);
  return form;
}

test("saves the choice, and does not put it in the address", async () => {
  const { store, id } = await setUp();

  expect(await saveDemoAnswer(store, id, formFor("declined"))).toBe(`/pay/callback?payment=${id}`);
  // The status only changes when the shop asks the bank.
  expect(await store.get(id)).toMatchObject({ demoOutcome: "declined", status: "created" });
});

test("cannot change the answer once the shop has it", async () => {
  const { store, id } = await setUp();
  await saveDemoAnswer(store, id, formFor("declined"));
  await store.setStatus(id, "declined");

  expect(await saveDemoAnswer(store, id, formFor("paid"))).toBe(`/pay/${id}`);
  expect(await store.get(id)).toMatchObject({ demoOutcome: "declined", status: "declined" });
});

test("asks for a bank first if there is none", async () => {
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  expect(await saveDemoAnswer(store, id, formFor("paid"))).toBe(`/pay/${id}/bank`);
});

test.each(["", "created", "refunded"])("refuses an outcome we do not offer: %o", async (outcome) => {
  const { store, id } = await setUp();
  await expect(saveDemoAnswer(store, id, formFor(outcome))).rejects.toThrow();
});

test("refuses a payment we do not know", async () => {
  const { store } = await setUp();
  await expect(saveDemoAnswer(store, "unknown", formFor("paid"))).rejects.toThrow(
    "Payment not found",
  );
});
