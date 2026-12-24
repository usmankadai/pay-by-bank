import { expect, test } from "vitest";
import type { ResultStatus } from "@/payments/status";
import { paymentSteps } from "./paymentSteps";

const now = new Date("2027-01-04T15:00:00Z");

function steps(...statuses: ResultStatus[]) {
  const changes = (["created", ...statuses] as const).map((status, minute) => ({
    status,
    at: `2027-01-04T14:3${minute}:00Z`,
  }));
  const payment = {
    id: "1",
    reference: "LH-204816",
    amountPence: 6400,
    bank: { id: "beacon", name: "Beacon" },
    startedAt: changes[0]!.at,
    history: changes,
    status: statuses.at(-1)!,
  };
  return paymentSteps(payment, now).map(({ label, note, state }) => `${label} | ${note} | ${state}`);
}

test("a pending payment shows what is still to come", () => {
  expect(steps("pending")).toEqual([
    "Payment created | 14:30 | done",
    "Customer approved it at Beacon | 14:31 | done",
    "Bank is sending the money | Now | current",
    "Money received | Waiting | todo",
  ]);
});

test("a payment we are checking never says that it failed", () => {
  expect(steps("checking")).toEqual([
    "Payment created | 14:30 | done",
    "Waiting for an answer from Beacon | 14:31 | current",
    "Money received | Not known yet | todo",
  ]);
});

test("a paid payment keeps its whole history", () => {
  expect(steps("checking", "pending", "paid")).toEqual([
    "Payment created | 14:30 | done",
    "Waiting for an answer from Beacon | 14:31 | done",
    "Customer approved it at Beacon | 14:32 | done",
    "Money received | 14:33 | done",
  ]);
});

test.each([
  ["declined", "Beacon declined it"],
  ["cancelled", "Customer cancelled at Beacon"],
  ["expired", "Customer ran out of time"],
] as const)("a %s payment stops there", (status, label) => {
  expect(steps(status)).toEqual([
    "Payment created | 14:30 | done",
    `${label} | 14:31 | stopped`,
  ]);
});
