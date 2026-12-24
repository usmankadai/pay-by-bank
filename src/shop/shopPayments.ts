import type { Payment, StatusChange } from "@/payments/payment";
import type { PaymentStore } from "@/payments/paymentStore";
import type { PaymentStatus, ResultStatus } from "@/payments/status";

// What the shop's page shows about a payment. The page is public, so there is
// nothing here about the customer or their account.
export type ShopPayment = {
  id: string;
  reference: string;
  amountPence: number;
  bank: { id: string; name: string };
  // When the payment was created, as an ISO date in UTC.
  startedAt: string;
  // Every status it has had, oldest first.
  history: StatusChange[];
  status: ResultStatus;
};

function toShopPayment({ id, reference, amountPence, bank, history, status }: Payment) {
  // The customer has not been to their bank yet, so the shop has nothing to do.
  if (status === "created" || !bank) return [];
  return [{ id, reference, amountPence, bank, startedAt: history[0]!.at, history, status }];
}

// The payments with these IDs that have a result to show, newest first.
export async function listShopPayments(
  store: PaymentStore,
  ids: string[],
): Promise<ShopPayment[]> {
  const payments = await store.getMany(ids);
  return payments
    .flatMap(toShopPayment)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export const filters = ["all", "attention", "paid", "not-paid"] as const;
export type Filter = (typeof filters)[number];

// Still waiting for the bank, so the shop must not ship it yet.
export function isWaiting(status: PaymentStatus): boolean {
  return status === "pending" || status === "checking";
}

const statusesIn: Record<Exclude<Filter, "all">, ResultStatus[]> = {
  attention: ["pending", "checking"],
  paid: ["paid"],
  "not-paid": ["declined", "cancelled", "expired"],
};

// The filter comes from the page's address, so it could be anything.
export function readFilter(value: unknown): Filter {
  return filters.find((filter) => filter === value) ?? "all";
}

export function filterPayments(payments: ShopPayment[], filter: Filter): ShopPayment[] {
  if (filter === "all") return payments;
  return payments.filter(({ status }) => statusesIn[filter].includes(status));
}
