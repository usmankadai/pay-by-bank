import type { PaymentStatus } from "./status";

// What Yapily told us. These are plain text, because Yapily could send a value
// that we have never seen.
type YapilyAnswer = {
  // Whether the customer agreed to the payment at their bank.
  consentStatus?: string;
  // Whether the bank accepted the payment. Only there once we have asked for it.
  paymentStatus?: string;
  // How far the money has got. Many banks leave it out, or stop part of the way.
  isoStatus?: string;
};

// The money has left the customer's account (ACSC) or reached the shop's (ACCC).
// Most UK banks never report more than ACSC.
const settled = ["ACSC", "ACCC"];

// The bank is still working on it.
const inProgress = ["ACCP", "ACFC", "ACSP", "ACTC", "ACWC", "ACWP", "PATC", "PDNG", "RCVD"];

// Turns Yapily's answer into one of our statuses. Anything we do not recognise
// becomes "checking", because we must never guess what happened to the money.
//
// See docs/yapily-notes.md for where each value comes from.
export function mapYapilyStatus({
  consentStatus,
  paymentStatus,
  isoStatus,
}: YapilyAnswer): PaymentStatus {
  // Once there is a payment, the consent no longer says how it went.
  if (paymentStatus || isoStatus) return mapPayment(paymentStatus, isoStatus);

  switch (consentStatus) {
    case "AWAITING_AUTHORIZATION":
      return "created";
    case "REJECTED":
      return "cancelled";
    case "FAILED":
      return "declined";
    case "EXPIRED":
      return "expired";
    default:
      return "checking";
  }
}

function mapPayment(paymentStatus?: string, isoStatus?: string): PaymentStatus {
  const isSettled = isoStatus !== undefined && settled.includes(isoStatus);
  const isInProgress = isoStatus === undefined || inProgress.includes(isoStatus);

  switch (paymentStatus) {
    case "PENDING":
    // COMPLETED only means that the bank accepted the payment. It does not mean
    // that the money has arrived.
    case "COMPLETED":
      if (isSettled) return "paid";
      if (isoStatus === "RJCT") return "declined";
      if (isoStatus === "CANC") return "cancelled";
      return isInProgress ? "pending" : "checking";

    case "FAILED":
      if (isoStatus === "CANC") return "cancelled";
      // The two disagree, so we cannot promise that no money was taken.
      return isSettled ? "checking" : "declined";

    default:
      return "checking";
  }
}
