import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { walnutDeskLamp } from "@/config/products";
import { checkPayment } from "./checkPayment";
import { continueToBank } from "./continueToBank";
import { finishPayment } from "./finishPayment";
import { createMemoryPaymentStore } from "./memoryPaymentStore";
import { newPayment } from "./payment";
import { createYapilyProvider } from "./yapilyProvider";

const keys = { applicationId: "an-id", secret: "a-secret" };

type Request = { method: string; path: string; headers: Headers; body: unknown };

// A stand-in for Yapily, with answers shaped like the examples in its docs. Each
// test changes the parts it cares about.
function fakeYapily() {
  const requests: Request[] = [];
  const yapily = {
    requests,
    consent: { status: "AUTHORIZED", consentToken: "consent-token" } as Record<string, unknown>,
    payment: { id: "pv3-1", status: "COMPLETED", statusDetails: { isoStatus: { code: "ACSC" } } },
    bankAddress: "https://bank.test/approve",
    // Runs before each answer, so a test can break or delay one.
    before: (async () => {}) as (request: Request) => Promise<void>,
    sent: () => requests.filter(({ method, path }) => method === "POST" && path === "/payments"),
  };

  vi.stubGlobal("fetch", async (url: string, options: RequestInit) => {
    const request = {
      method: options.method!,
      path: url.replace("https://api.yapily.com", ""),
      headers: new Headers(options.headers),
      body: options.body ? JSON.parse(String(options.body)) : undefined,
    };
    requests.push(request);
    await yapily.before(request);

    if (request.path === "/payment-auth-requests") {
      const data = { id: "consent-1", authorisationUrl: yapily.bankAddress };
      return Response.json({ data }, { status: 201 });
    }
    if (request.path === "/consents/consent-1") return Response.json({ data: yapily.consent });
    if (request.path === "/payments") return Response.json({ data: yapily.payment });
    if (request.path === "/payments/pv3-1/details") {
      return Response.json({ data: { payments: [yapily.payment] } });
    }
    return Response.json({ error: { message: "private-details" } }, { status: 404 });
  });
  return yapily;
}

let log: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  log = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// A payment whose customer has been sent to their bank.
async function atTheBank() {
  const yapily = fakeYapily();
  const store = createMemoryPaymentStore();
  const provider = createYapilyProvider(keys, store, "https://shop.test");
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  await store.setBank(id, { id: "modelo-sandbox", name: "Modelo Sandbox" });
  const bankAddress = await continueToBank(store, provider, id);

  return {
    yapily,
    store,
    id,
    bankAddress,
    comeBack: (extra = {}) =>
      finishPayment(store, provider, new URLSearchParams({ payment: id, ...extra })),
    checkAgain: () => checkPayment(store, provider, id),
    startAgain: () => continueToBank(store, provider, id),
    saved: async () => (await store.get(id))!,
  };
}

test("asks for consent to the saved amount, and sends the customer to their bank", async () => {
  const { yapily, bankAddress, id, saved } = await atTheBank();
  const { reference, idempotencyId, yapilyConsentId } = await saved();

  expect(bankAddress).toBe("https://bank.test/approve");
  expect(yapilyConsentId).toBe("consent-1");
  expect(yapily.requests).toHaveLength(1);
  expect(yapily.requests[0]).toMatchObject({ method: "POST", path: "/payment-auth-requests" });
  expect(yapily.requests[0]!.headers.get("Authorization")).toBe(`Basic ${btoa("an-id:a-secret")}`);
  expect(yapily.requests[0]!.body).toEqual({
    applicationUserId: id,
    institutionId: "modelo-sandbox",
    callback: `https://shop.test/pay/callback?payment=${id}`,
    oneTimeToken: true,
    paymentRequest: {
      type: "DOMESTIC_PAYMENT",
      reference,
      paymentIdempotencyId: idempotencyId,
      amount: { amount: 64, currency: "GBP" },
      payee: {
        name: "Lumen House Ltd",
        accountIdentifications: [
          { type: "SORT_CODE", identification: "000000" },
          { type: "ACCOUNT_NUMBER", identification: "12345678" },
        ],
      },
    },
  });
});

test("only sends the customer to a secure address", async () => {
  const { yapily, startAgain } = await atTheBank();
  yapily.bankAddress = "http://bank.test/approve";
  await expect(startAgain()).rejects.toThrow("unexpected");
});

test("sends the same payment that the customer approved, with their consent", async () => {
  const { yapily, comeBack, saved } = await atTheBank();
  await comeBack();

  const approved = yapily.requests[0]!.body as { paymentRequest: unknown };
  expect(yapily.sent()).toHaveLength(1);
  expect(yapily.sent()[0]!.body).toEqual(approved.paymentRequest);
  expect(yapily.sent()[0]!.headers.get("Consent")).toBe("consent-token");
  expect(await saved()).toMatchObject({ status: "paid", yapilyPaymentId: "pv3-1" });
});

test("COMPLETED without a settlement code is pending, not paid", async () => {
  const { yapily, comeBack, checkAgain, saved } = await atTheBank();
  yapily.payment.statusDetails.isoStatus.code = "PDNG";
  await comeBack();
  expect((await saved()).status).toBe("pending");

  yapily.payment.statusDetails.isoStatus.code = "ACSC";
  await checkAgain();
  expect((await saved()).status).toBe("paid");
  expect(yapily.requests.at(-1)!.headers.get("Consent")).toBe("consent-token");
  expect(yapily.sent()).toHaveLength(1);
});

test.each([
  ["REJECTED", "cancelled"],
  ["FAILED", "declined"],
  ["EXPIRED", "expired"],
  ["AWAITING_AUTHORIZATION", "created"],
  ["SOMETHING_NEW", "checking"],
])("sends no payment when the consent is %s", async (consentStatus, status) => {
  const { yapily, comeBack, saved } = await atTheBank();
  yapily.consent = { status: consentStatus };

  // Anyone can type a token into the address. It changes nothing.
  await comeBack({ consent: "made-up-token", "one-time-token": "made-up-token" });
  expect((await saved()).status).toBe(status);
  expect(yapily.sent()).toHaveLength(0);
});

test("coming back without going to the bank sends nothing", async () => {
  const yapily = fakeYapily();
  const store = createMemoryPaymentStore();
  const { id } = await store.createOnce(newPayment(walnutDeskLamp, randomUUID()));
  const provider = createYapilyProvider(keys, store, "https://shop.test");

  await finishPayment(store, provider, new URLSearchParams({ payment: id }));
  expect((await store.get(id))?.status).toBe("created");
  expect(yapily.requests).toHaveLength(0);
});

test("coming back in two tabs at once sends one payment", async () => {
  const { yapily, comeBack, saved } = await atTheBank();
  await Promise.all([comeBack(), comeBack()]);

  expect(yapily.sent()).toHaveLength(1);
  expect((await saved()).status).toBe("paid");
});

test("a tab that is slow to answer does not replace what another found out", async () => {
  const { yapily, comeBack, saved } = await atTheBank();
  let failSlowTab = () => {};
  yapily.before = () => new Promise((_, reject) => (failSlowTab = () => reject(new Error("lost"))));
  const slowTab = comeBack();
  await vi.waitFor(() => expect(yapily.requests).toHaveLength(2));

  yapily.before = async () => {};
  await comeBack();
  failSlowTab();
  await slowTab;
  expect((await saved()).status).toBe("paid");
});

test("never sends a payment again if we did not hear back", async () => {
  const { yapily, comeBack, checkAgain, startAgain, id, saved } = await atTheBank();
  yapily.before = async ({ path }) => {
    if (path !== "/payments") return;
    // Already "checking", in case the server stops at this moment.
    expect((await saved()).status).toBe("checking");
    throw new Error("timed out");
  };
  await comeBack();
  expect((await saved()).status).toBe("checking");

  yapily.before = async () => {};
  await checkAgain();
  await comeBack();
  expect(await startAgain()).toBe(`/pay/${id}`);

  expect(yapily.sent()).toHaveLength(1);
  expect((await saved()).status).toBe("checking");
});

test("an expired consent does not mean unpaid, if we had already sent the payment", async () => {
  const { yapily, comeBack, checkAgain, saved } = await atTheBank();
  yapily.before = async ({ path }) => {
    if (path === "/payments") throw new Error("timed out");
  };
  await comeBack();

  yapily.consent = { status: "EXPIRED" };
  await checkAgain();
  expect((await saved()).status).toBe("checking");
});

test("carries on if Yapily was down before we sent the payment", async () => {
  const { yapily, comeBack, checkAgain, saved } = await atTheBank();
  yapily.before = () => Promise.reject(new Error("down"));
  await comeBack();
  expect((await saved()).status).toBe("checking");
  expect(yapily.sent()).toHaveLength(0);

  yapily.before = async () => {};
  await checkAgain();
  expect((await saved()).status).toBe("paid");
  expect(yapily.sent()).toHaveLength(1);
});

test.each([
  ["no consent token", { status: "AUTHORIZED" }],
  ["an answer we do not understand", { state: "private-details" }],
])("says checking and sends nothing when Yapily sends %s", async (_, consent) => {
  const { yapily, comeBack, saved } = await atTheBank();
  yapily.consent = consent;
  await comeBack();
  expect((await saved()).status).toBe("checking");
  expect(yapily.sent()).toHaveLength(0);
});

test("does not take another payment's details for ours", async () => {
  const { yapily, comeBack, checkAgain, saved } = await atTheBank();
  yapily.payment.statusDetails.isoStatus.code = "PDNG";
  await comeBack();

  yapily.before = async ({ path }) => {
    if (path.endsWith("/details")) {
      yapily.payment = { ...yapily.payment, id: "pv3-2", status: "FAILED" };
    }
  };
  await checkAgain();
  expect((await saved()).status).toBe("checking");
});

test("logs nothing private", async () => {
  const { yapily, comeBack, checkAgain } = await atTheBank();
  yapily.before = async ({ path }) => {
    if (path === "/payments") throw new Error("consent-token a-secret 12345678");
  };
  await comeBack();
  yapily.consent = { state: "private-details" };
  await checkAgain();

  const logged = JSON.stringify(log.mock.calls);
  expect(log).toHaveBeenCalled();
  for (const secret of ["consent-token", "a-secret", "12345678", "private-details"]) {
    expect(logged).not.toContain(secret);
  }
});
