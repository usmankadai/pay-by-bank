import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { addPaymentId, readPaymentIds } from "./visitorPayments";

const [first, second] = [randomUUID(), randomUUID()];

test("a new visitor has no payments", () => {
  expect(readPaymentIds(undefined)).toEqual([]);
  expect(readPaymentIds("")).toEqual([]);
});

test("remembers each payment once, newest first", () => {
  const cookie = addPaymentId(addPaymentId(undefined, first), second);
  expect(readPaymentIds(cookie)).toEqual([second, first]);
  expect(readPaymentIds(addPaymentId(cookie, first))).toEqual([first, second]);
});

test("ignores anything in the cookie that is not a payment ID", () => {
  expect(readPaymentIds(`' or 1=1.${first}.unknown`)).toEqual([first]);
});

test("keeps the newest 20, so the cookie never gets too big", () => {
  const ids = Array.from({ length: 25 }, () => randomUUID());
  const cookie = ids.reduce<string | undefined>(addPaymentId, undefined);
  expect(readPaymentIds(cookie)).toEqual(ids.reverse().slice(0, 20));
  expect(readPaymentIds(ids.join("."))).toHaveLength(20);
});
