import type { Step } from "@/components/ProgressSteps/ProgressSteps";
import type { PaymentStatus } from "@/payments/status";
import { formatStarted } from "./formatStarted";
import type { ShopPayment } from "./shopPayments";

function describe(status: PaymentStatus, bankName: string): string {
  switch (status) {
    case "created":
      return "Payment created";
    case "pending":
      return `Customer approved it at ${bankName}`;
    case "checking":
      return `Waiting for an answer from ${bankName}`;
    case "paid":
      return "Money received";
    case "declined":
      return `${bankName} declined it`;
    case "cancelled":
      return `Customer cancelled at ${bankName}`;
    case "expired":
      return "Customer ran out of time";
  }
}

const endsUnpaid: PaymentStatus[] = ["declined", "cancelled", "expired"];

// What has happened to a payment, from its saved history, then what is still to come.
export function paymentSteps({ history, bank, status }: ShopPayment, now: Date): Step[] {
  const steps = history.map((change): Step => ({
    label: describe(change.status, bank.name),
    note: formatStarted(change.at, now),
    state: endsUnpaid.includes(change.status) ? "stopped" : "done",
  }));

  if (status === "pending") {
    steps.push(
      { label: "Bank is sending the money", note: "Now", state: "current" },
      { label: "Money received", note: "Waiting", state: "todo" },
    );
  }
  if (status === "checking") {
    // We are still waiting for that answer, so it is not done.
    steps.push(
      { ...steps.pop()!, state: "current" },
      { label: "Money received", note: "Not known yet", state: "todo" },
    );
  }
  return steps;
}
