import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { listYapilyBanks } from "./yapilyBanks";

const keys = { applicationId: "an-id", secret: "a-secret" };

// Shaped like the example in Yapily's docs.
const modelo = {
  id: "modelo-sandbox",
  name: "Modelo Sandbox",
  fullName: "Modelo Sandbox",
  countries: [
    { displayName: "Italy", countryCode2: "IT" },
    { displayName: "United Kingdom", countryCode2: "GB" },
  ],
  environmentType: "SANDBOX",
  features: ["ACCOUNTS", "CREATE_DOMESTIC_SINGLE_PAYMENT"],
};

const fetchMock = vi.fn<typeof fetch>();
let log: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const answerWith = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(Response.json(body, { status }));

const names = async () => (await listYapilyBanks(keys)).map(({ name }) => name);

test("asks Yapily, and signs in with the keys", async () => {
  answerWith({ data: [modelo] });
  expect(await listYapilyBanks(keys)).toMatchObject([
    { id: "modelo-sandbox", name: "Modelo Sandbox" },
  ]);

  const [url, options] = fetchMock.mock.calls[0]!;
  expect(url).toBe("https://api.yapily.com/institutions");
  expect(new Headers(options?.headers).get("Authorization")).toBe(`Basic ${btoa("an-id:a-secret")}`);
});

test.each([
  ["is live", { environmentType: "LIVE" }],
  ["does not say if it is live", { environmentType: undefined }],
  ["is not in the UK", { countries: [{ countryCode2: "IT" }] }],
  ["cannot take a single payment", { features: ["ACCOUNTS"] }],
  ["has no list of features", { features: undefined }],
  ["has no name", { name: undefined }],
])("leaves out a bank that %s", async (_, change) => {
  answerWith({ data: [{ ...modelo, ...change }, { ...modelo, name: "The Other Bank" }] });
  expect(await names()).toEqual(["The Other Bank"]);
});

test("sorts the banks by name", async () => {
  answerWith({ data: ["Zebra", "apple", "Mango"].map((name) => ({ ...modelo, id: name, name })) });
  expect(await names()).toEqual(["apple", "Mango", "Zebra"]);
});

test.each([
  ["Yapily answered 401", 401, { error: { code: 401, message: "private-details" } }],
  ["Yapily sent something unexpected", 200, { banks: "private-details" }],
])('throws "%s", and logs nothing private', async (message, status, body) => {
  answerWith(body, status);
  await expect(listYapilyBanks(keys)).rejects.toThrow(message);

  const logged = JSON.stringify(log.mock.calls);
  expect(logged).toContain(`${message} for /institutions`);
  for (const secret of ["private-details", "a-secret", btoa("an-id:a-secret")]) {
    expect(logged).not.toContain(secret);
  }
});

test("throws when Yapily cannot be reached", async () => {
  fetchMock.mockRejectedValue(new TypeError("fetch failed"));
  await expect(listYapilyBanks(keys)).rejects.toThrow();
});
