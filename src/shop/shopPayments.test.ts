import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { createMemoryPaymentStore } from "@/payments/memoryPaymentStore";
import { newPayment } from "@/payments/payment";
import type { PaymentStatus, ResultStatus } from "@/payments/status";
import { filterPayments, filters, listShopPayments, readFilter } from "./shopPayments";

beforeEach(() => {
  vi.useFakeTimers({ now: new Date("2027-01-04T14:00:00Z") });
});

afterEach(() => {
  vi.useRealTimers();
});

const store = createMemoryPaymentStore();
const kestrel = { id: "kestrel-bank", name: "Kestrel Bank" };

async function pay(status: PaymentStatus) {
  vi.advanceTimersByTime(60_000);
  const payment = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  await store.setBank(payment.id, kestrel);
  return store.setStatus(payment.id, status);
}

test("lists only the payments asked for, newest first", async () => {
  const older = await pay("paid");
  await pay("paid");
  const newer = await pay("pending");

  const listed = await listShopPayments(store, [older.id, newer.id, randomUUID()]);
  expect(listed.map(({ id }) => id)).toEqual([newer.id, older.id]);
});

test("leaves out a payment the customer has not taken to their bank", async () => {
  const { id } = await pay("created");
  expect(await listShopPayments(store, [id])).toEqual([]);
});

test("shows nothing about the payment beyond what the shop needs", async () => {
  const { id, reference } = await pay("paid");
  expect(await listShopPayments(store, [id])).toEqual([
    {
      id,
      reference,
      amountPence: 6400,
      bank: kestrel,
      startedAt: "2027-01-04T14:01:00.000Z",
      history: [
        { status: "created", at: "2027-01-04T14:01:00.000Z" },
        { status: "paid", at: "2027-01-04T14:01:00.000Z" },
      ],
      status: "paid",
    },
  ]);
});

const groups: Record<ResultStatus, string> = {
  pending: "attention",
  checking: "attention",
  paid: "paid",
  declined: "not-paid",
  cancelled: "not-paid",
  expired: "not-paid",
};

test.each(Object.entries(groups))("%s is only under all and %s", async (status, group) => {
  const { id } = await pay(status as ResultStatus);
  const payments = await listShopPayments(store, [id]);
  const found = filters.filter((filter) => filterPayments(payments, filter).length === 1);
  expect(found).toEqual(["all", group]);
});

test("an unknown filter in the address shows everything", () => {
  expect(readFilter("paid")).toBe("paid");
  expect(readFilter("unknown")).toBe("all");
  expect(readFilter(undefined)).toBe("all");
  expect(readFilter(["paid", "all"])).toBe("all");
});
