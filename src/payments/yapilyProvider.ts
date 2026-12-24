import type { YapilyKeys } from "./mode";
import type { Payment } from "./payment";
import type { PaymentProvider } from "./paymentProvider";
import type { PaymentStore } from "./paymentStore";
import type { PaymentStatus } from "./status";
import { listYapilyBanks } from "./yapilyBanks";
import { getConsent, getPayment, requestConsent, sendPayment } from "./yapilyPayment";
import { mapYapilyStatus } from "./yapilyStatus";

// Sandbox mode. "siteUrl" is our own address, for the way back from the bank.
export function createYapilyProvider(
  keys: YapilyKeys,
  store: PaymentStore,
  siteUrl: string,
): PaymentProvider {
  // Finds out how a payment is going. If the customer has approved it and we have
  // not sent it yet, this sends it.
  async function findOutStatus(payment: Payment): Promise<PaymentStatus> {
    // They have not been to their bank yet.
    if (!payment.yapilyConsentId) return "created";

    const { status, consentToken } = await getConsent(keys, payment.yapilyConsentId);

    if (payment.yapilyPaymentId) {
      if (!consentToken) throw new Error("Yapily sent no consent token");
      return mapYapilyStatus(await getPayment(keys, payment.yapilyPaymentId, consentToken));
    }

    // We sent it, but never heard back. It may have been paid, so do not send it
    // again.
    if (payment.sentToYapily) return "checking";

    // No money can move until we send the payment, so the consent says it all.
    if (status !== "AUTHORIZED") return mapYapilyStatus({ consentStatus: status });
    if (!consentToken) throw new Error("Yapily sent no consent token");

    // Only one request can ever get past this line, even with two tabs open.
    if (!(await store.markAsSent(payment.id))) return "checking";

    const sent = await sendPayment(keys, payment, consentToken);
    await store.setYapilyPaymentId(payment.id, sent.id);
    return mapYapilyStatus(sent);
  }

  return {
    listBanks: () => listYapilyBanks(keys),

    async startAuthorisation(payment, bankId) {
      const callback = `${siteUrl}/pay/callback?payment=${payment.id}`;
      const consent = await requestConsent(keys, payment, bankId, callback);
      // Saved before the customer leaves, so we never need to trust what the
      // callback address says about it.
      await store.setYapilyConsentId(payment.id, consent.consentId);
      return { redirectUrl: consent.authorisationUrl };
    },

    completeAuthorisation: findOutStatus,
    getStatus: findOutStatus,
  };
}
