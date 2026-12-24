import { expect, test } from "vitest";
import { readDatabaseUrl } from "./databaseUrl";

test("uses the database when there is one", () => {
  const DATABASE_URL = "postgres://localhost:5432/pay_by_bank";
  expect(readDatabaseUrl({ DATABASE_URL: ` ${DATABASE_URL}\n` })).toBe(DATABASE_URL);
  expect(readDatabaseUrl({ DATABASE_URL, VERCEL: "1" })).toBe(DATABASE_URL);
});

test.each([undefined, "", " "])("keeps payments in memory when it is %o", (DATABASE_URL) => {
  expect(readDatabaseUrl({ DATABASE_URL })).toBeNull();
});

test("never keeps payments in memory on Vercel", () => {
  expect(() => readDatabaseUrl({ VERCEL: "1" })).toThrow("Set DATABASE_URL on Vercel");
});
