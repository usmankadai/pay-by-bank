import type { ResultStatus } from "@/payments/status";
import styles from "./StatusBadge.module.scss";

// TypeScript reports an error here if a status is missing its words.
const labels: Record<ResultStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  checking: "Still checking",
  declined: "Declined",
  cancelled: "Cancelled",
  expired: "Timed out",
};

export function StatusBadge({ status }: { status: ResultStatus }) {
  return <span className={`${styles.badge} ${styles[status]}`}>{labels[status]}</span>;
}
