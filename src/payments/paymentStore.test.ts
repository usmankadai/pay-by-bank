import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";
import { createPostgresPaymentStore } from "./postgresPaymentStore";

// Both ways of saving payments must behave the same, so both take the same tests.
//
// The database is only tested when TEST_DATABASE_URL is set. See docs/database.md.
// CI must always test it, so there it is an error to leave it out.
const testDatabase = process.env.TEST_DATABASE_URL;
if (process.env.CI && !testDatabase) throw new Error("Set TEST_DATABASE_URL in CI");

const pool = new Pool({ connectionString: testDatabase });
afterAll(() => pool.end());

const beacon = { id: "beacon", name: "Beacon" };

describe.each([
  { name: "memory", createStore: createMemoryPaymentStore, skip: false },
  { name: "PostgreSQL", createStore: () => createPostgresPaymentStore(pool), skip: !testDatabase },
])("$name", ({ createStore, skip }) => {
  beforeEach((context) => context.skip(skip));

  beforeEach(() => {
    // Only the date is fake. The database needs the real timers.
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-04T14:32:00Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  async function storeWithPayment() {
    const store = createStore();
    const payment = newPayment(walnutDeskLamp, randomUUID());
    await store.createOnce(payment);
    return { store, payment };
  }

  test("gives back the payment it saved", async () => {
    const { store, payment } = await storeWithPayment();
    expect(await store.get(payment.id)).toEqual(payment);
  });

  test("gives back several payments, and leaves out any it does not know", async () => {
    const { store, payment } = await storeWithPayment();
    const second = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
    await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));

    const found = await store.getMany([second.id, "unknown", payment.id]);
    expect(found).toHaveLength(2);
    expect(found).toEqual(expect.arrayContaining([payment, second]));
    expect(await store.getMany([])).toEqual([]);
  });

  test("has nothing for an ID it does not know", async () => {
    const { store } = await storeWithPayment();
    expect(await store.get("unknown")).toBeNull();
    await expect(store.setBank("unknown", beacon)).rejects.toThrow("Payment not found");
    await expect(store.setStatus("unknown", "paid")).rejects.toThrow("Payment not found");
    await expect(store.setDemoOutcome("unknown", "paid")).rejects.toThrow("Payment not found");
    await expect(store.setYapilyConsentId("unknown", "a")).rejects.toThrow("Payment not found");
    await expect(store.markAsSent("unknown")).rejects.toThrow("Payment not found");
    await expect(store.setYapilyPaymentId("unknown", "a")).rejects.toThrow("Payment not found");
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

  test("saves everything about a payment that was made", async () => {
    const { store, payment } = await storeWithPayment();
    await store.setBank(payment.id, beacon);
    await store.setYapilyConsentId(payment.id, "consent-1");
    await store.markAsSent(payment.id);
    await store.setYapilyPaymentId(payment.id, "pv3-1");
    const saved = await store.setStatus(payment.id, "paid");

    expect(saved).toEqual({
      ...payment,
      bank: beacon,
      status: "paid",
      history: [
        { status: "created", at: "2027-01-04T14:32:00.000Z" },
        { status: "checking", at: "2027-01-04T14:32:00.000Z" },
        { status: "paid", at: "2027-01-04T14:32:00.000Z" },
      ],
      yapilyConsentId: "consent-1",
      sentToYapily: true,
      yapilyPaymentId: "pv3-1",
    });
    expect(await store.get(payment.id)).toEqual(saved);
  });

  test("saving the same payment many times at once keeps one", async () => {
    const store = createStore();
    const id = randomUUID();
    const saved = await Promise.all(
      Array.from({ length: 10 }, () => store.createOnce(newPayment(walnutDeskLamp, id))),
    );
    expect(new Set(saved.map(({ idempotencyId }) => idempotencyId)).size).toBe(1);
  });

  test("keeps text that looks like SQL as plain text", async () => {
    const { store, payment } = await storeWithPayment();
    const oddName = "'); drop table payments; --";
    await store.setBank(payment.id, { id: "odd", name: oddName });
    expect((await store.get(payment.id))?.bank?.name).toBe(oddName);
    expect(await store.get("' or '1'='1")).toBeNull();
  });

  test("only the first request may send a payment, even if many arrive together", async () => {
    const { store, payment } = await storeWithPayment();
    const answers = await Promise.all(
      Array.from({ length: 10 }, () => store.markAsSent(payment.id)),
    );

    expect(answers.filter(Boolean)).toHaveLength(1);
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
});
