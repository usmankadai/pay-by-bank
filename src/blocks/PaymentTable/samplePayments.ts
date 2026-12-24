import type { ShopPayment } from "@/shop/shopPayments";

// Made-up payments for the stories, one with each status.
export const sampleNow = new Date("2027-01-04T15:00:00Z");

const amountPence = 6400;

export const samplePayments: ShopPayment[] = [
  {
    id: "1",
    reference: "LH-204816",
    amountPence,
    bank: { id: "kestrel-bank", name: "Kestrel Bank" },
    startedAt: "2027-01-04T14:32:00Z",
    status: "pending",
  },
  {
    id: "2",
    reference: "LH-204781",
    amountPence,
    bank: { id: "harbour-bank", name: "Harbour Bank" },
    startedAt: "2027-01-04T14:27:00Z",
    status: "checking",
  },
  {
    id: "3",
    reference: "LH-204650",
    amountPence,
    bank: { id: "alder-bank", name: "Alder Bank" },
    startedAt: "2027-01-04T14:05:00Z",
    status: "paid",
  },
  {
    id: "4",
    reference: "LH-204533",
    amountPence,
    bank: { id: "castlegate", name: "Castlegate" },
    startedAt: "2027-01-04T13:51:00Z",
    status: "declined",
  },
  {
    id: "5",
    reference: "LH-204412",
    amountPence,
    bank: { id: "beacon", name: "Beacon" },
    startedAt: "2027-01-03T13:20:00Z",
    status: "expired",
  },
  {
    id: "6",
    reference: "LH-204208",
    amountPence,
    bank: { id: "northwold", name: "Northwold" },
    startedAt: "2027-01-03T12:15:00Z",
    status: "cancelled",
  },
];
