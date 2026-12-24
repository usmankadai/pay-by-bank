import type { ResultStatus } from "@/payments/status";
import styles from "./ShopStatus.module.scss";

// What the payment means for the shop, and what to do about it.
function words(status: ResultStatus, bankName: string): { heading: string; reason: string } {
  switch (status) {
    case "pending":
      return {
        heading: "Pending. Don't ship yet.",
        reason: `${bankName} has the customer's approval, but hasn't confirmed the money yet.`,
      };
    case "checking":
      return {
        heading: "Still checking. Don't ship yet.",
        reason: `${bankName} hasn't answered, so we don't know if the payment went through.`,
      };
    case "paid":
      return {
        heading: "Paid. Ready to ship.",
        reason: `The money has left the customer's account at ${bankName}.`,
      };
    case "declined":
      return {
        heading: "Declined. Nothing to ship.",
        reason: `${bankName} said no to this payment. The customer can try again.`,
      };
    case "cancelled":
      return {
        heading: "Cancelled. Nothing to ship.",
        reason: `The customer cancelled at ${bankName}. They can still come back and pay.`,
      };
    case "expired":
      return {
        heading: "Timed out. Nothing to ship.",
        reason: "The customer didn't approve it in time. They can try again.",
      };
  }
}

type ShopStatusProps = { status: ResultStatus; bankName: string };

export function ShopStatus({ status, bankName }: ShopStatusProps) {
  const { heading, reason } = words(status, bankName);
  // Read out by screen readers if it changes while the page is open.
  return (
    <div role="status" className={`${styles.status} ${styles[status]}`}>
      <p className={styles.heading}>{heading}</p>
      <p className={styles.reason}>{reason}</p>
    </div>
  );
}
