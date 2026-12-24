import { expect, test } from "vitest";
import { readSiteUrl, readYapilyKeys } from "./mode";

test.each([
  {},
  { YAPILY_APPLICATION_ID: "", YAPILY_APPLICATION_SECRET: "" },
  { YAPILY_APPLICATION_ID: " ", YAPILY_APPLICATION_SECRET: " " },
])("no keys means demo mode: %o", (env) => {
  expect(readYapilyKeys(env)).toBeNull();
});

test("reads both keys, without any spaces around them", () => {
  const env = { YAPILY_APPLICATION_ID: " an-id ", YAPILY_APPLICATION_SECRET: "a-secret\n" };
  expect(readYapilyKeys(env)).toEqual({ applicationId: "an-id", secret: "a-secret" });
});

test("only one key is a mistake, and the error does not show it", () => {
  expect(() => readYapilyKeys({ YAPILY_APPLICATION_ID: "an-id" })).toThrow("Set both");

  const readSecretOnly = () => readYapilyKeys({ YAPILY_APPLICATION_SECRET: "a-secret" });
  expect(readSecretOnly).toThrow("Set both");
  expect(readSecretOnly).not.toThrow("a-secret");
});

test.each([
  ["http://localhost:3000", "http://localhost:3000"],
  [" https://example.com/ ", "https://example.com"],
])("reads the address of the site from %o", (address, expected) => {
  expect(readSiteUrl({ SITE_URL: address })).toBe(expected);
});

test.each([undefined, "", "example.com", "localhost:3000"])(
  "needs a full address for the site, not %o",
  (address) => {
    expect(() => readSiteUrl({ SITE_URL: address })).toThrow("Set SITE_URL");
  },
);
