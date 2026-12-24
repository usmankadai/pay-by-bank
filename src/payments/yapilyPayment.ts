import { z } from "zod";
import { shop } from "@/config/shop";
import type { YapilyKeys } from "./mode";
import type { Payment } from "./payment";
import { askYapily } from "./yapilyClient";

// The four requests that make one payment. See docs/yapily-notes.md.

// What we ask Yapily to pay. The customer approves this at their bank, and then
// we send exactly the same thing again to make the payment.
function paymentRequest(payment: Payment) {
  return {
    type: "DOMESTIC_PAYMENT",
    reference: payment.reference,
    paymentIdempotencyId: payment.idempotencyId,
    // Yapily wants pounds. We only ever store pence.
    amount: { amount: payment.amountPence / 100, currency: "GBP" },
    payee: {
      name: payment.payee,
      accountIdentifications: [
        { type: "SORT_CODE", identification: shop.account.sortCode.replaceAll("-", "") },
        { type: "ACCOUNT_NUMBER", identification: shop.account.number },
      ],
    },
  };
}

const consentRequestSchema = z.object({
  data: z.object({
    id: z.string().min(1),
    authorisationUrl: z.url({ protocol: /^https$/ }),
  }),
});

// Asks for the customer's consent. Gives the address of their bank.
export async function requestConsent(
  keys: YapilyKeys,
  payment: Payment,
  bankId: string,
  callback: string,
) {
  const { data } = await askYapily(keys, "/payment-auth-requests", {
    schema: consentRequestSchema,
    body: {
      // Yapily needs a name for the customer. We have no accounts, so each payment
      // counts as a new customer.
      applicationUserId: payment.id,
      institutionId: bankId,
      callback,
      // Keeps the consent token out of the callback address, where it could end up
      // in the browser's history and the server's logs.
      oneTimeToken: true,
      paymentRequest: paymentRequest(payment),
    },
  });
  return { consentId: data.id, authorisationUrl: data.authorisationUrl };
}

const consentSchema = z.object({
  data: z.object({
    status: z.string(),
    // Only there once the customer has approved.
    consentToken: z.string().min(1).nullish(),
  }),
});

export async function getConsent(keys: YapilyKeys, consentId: string) {
  const { data } = await askYapily(keys, `/consents/${encodeURIComponent(consentId)}`, {
    schema: consentSchema,
  });
  return data;
}

const paymentSchema = z.object({
  id: z.string().min(1),
  status: z.string(),
  statusDetails: z
    .object({ isoStatus: z.object({ code: z.string().nullish() }).nullish() })
    .nullish(),
});

function readPayment({ id, status, statusDetails }: z.infer<typeof paymentSchema>) {
  return {
    id,
    paymentStatus: status,
    isoStatus: statusDetails?.isoStatus?.code ?? undefined,
  };
}

// Makes the payment. This is the only request that moves money.
export async function sendPayment(keys: YapilyKeys, payment: Payment, consentToken: string) {
  const { data } = await askYapily(keys, "/payments", {
    schema: z.object({ data: paymentSchema }),
    body: paymentRequest(payment),
    consentToken,
    // Longer than usual. If we stop waiting, we cannot tell if it was paid.
    longestWait: 25_000,
  });
  return readPayment(data);
}

export async function getPayment(keys: YapilyKeys, yapilyPaymentId: string, consentToken: string) {
  const path = `/payments/${encodeURIComponent(yapilyPaymentId)}/details`;
  const { data } = await askYapily(keys, path, {
    schema: z.object({ data: z.object({ payments: z.array(paymentSchema) }) }),
    consentToken,
  });

  const found = data.payments.find(({ id }) => id === yapilyPaymentId);
  if (!found) throw new Error("Yapily did not send the payment we asked for");
  return readPayment(found);
}
