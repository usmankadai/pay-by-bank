import type { ResultStatus } from "@/payments/status";
import type { ShopPayment } from "@/shop/shopPayments";

// Made-up payments for the stories, one with each status.
export const sampleNow = new Date("2027-01-04T15:00:00Z");

function sample(
  reference: string,
  bank: ShopPayment["bank"],
  startedAt: string,
  status: ResultStatus,
): ShopPayment {
  const aMinuteLater = new Date(Date.parse(startedAt) + 60_000).toISOString();
  return {
    id: reference,
    reference,
    amountPence: 6400,
    bank,
    startedAt,
    history: [
      { status: "created", at: startedAt },
      { status, at: aMinuteLater },
    ],
    status,
  };
}

export const samplePayments = {
  pending: sample(
    "LH-204816",
    { id: "kestrel-bank", name: "Kestrel Bank" },
    "2027-01-04T14:32:00Z",
    "pending",
  ),
  checking: sample(
    "LH-204781",
    { id: "harbour-bank", name: "Harbour Bank" },
    "2027-01-04T14:27:00Z",
    "checking",
  ),
  paid: sample(
    "LH-204650",
    { id: "alder-bank", name: "Alder Bank" },
    "2027-01-04T14:05:00Z",
    "paid",
  ),
  declined: sample(
    "LH-204533",
    { id: "castlegate", name: "Castlegate" },
    "2027-01-04T13:51:00Z",
    "declined",
  ),
  expired: sample(
    "LH-204412",
    { id: "beacon", name: "Beacon" },
    "2027-01-03T13:20:00Z",
    "expired",
  ),
  cancelled: sample(
    "LH-204208",
    { id: "northwold", name: "Northwold" },
    "2027-01-03T12:15:00Z",
    "cancelled",
  ),
};
