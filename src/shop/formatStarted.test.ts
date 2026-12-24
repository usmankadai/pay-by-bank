import { expect, test } from "vitest";
import { formatStarted } from "./formatStarted";

test("shows only the time for a payment made today", () => {
  const now = new Date("2027-01-04T18:00:00Z");
  expect(formatStarted("2027-01-04T14:32:00Z", now)).toBe("14:32");
});

test("adds the date for an earlier day", () => {
  const now = new Date("2027-01-04T00:10:00Z");
  expect(formatStarted("2027-01-03T23:50:00Z", now)).toBe("3 Jan, 23:50");
});

test("uses the time in the UK, even in summer", () => {
  // 23:30 in UTC is already half past midnight the next day in London.
  const now = new Date("2027-07-02T08:00:00Z");
  expect(formatStarted("2027-07-01T23:30:00Z", now)).toBe("00:30");
});
