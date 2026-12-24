import type { ResultStatus } from "@/payments/status";
import styles from "./StatusIcon.module.scss";

// Each drawing is an SVG path on a 64 by 64 grid.
const drawings: Record<ResultStatus, string> = {
  // A tick
  paid: "M19 33l9 9 17-19",
  // The hands of a clock
  pending: "M32 15v18l11 7",
  // A question mark
  checking: "M25 25a7 7 0 1 1 10.5 6.2c-2.5 1.3-3.5 2.6-3.5 5.3M32 45.5v.1",
  // A cross
  declined: "M21 21l22 22M43 21 21 43",
  // A minus sign
  cancelled: "M19 32h26",
  // An hourglass
  expired:
    "M22 15h20M22 49h20M25 15c0 10 14 12 14 17s-14 7-14 17M39 15c0 10-14 12-14 17s14 7 14 17",
};

type StatusIconProps = {
  status: ResultStatus;
  // Draws a circle around it.
  ring?: boolean;
};

// Fills the space it is given and takes the colour of the text around it. Hidden
// from screen readers, because the words beside it always say the same thing.
export function StatusIcon({ status, ring = false }: StatusIconProps) {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className={styles.icon}>
      {ring && <circle cx="32" cy="32" r="28" />}
      <path d={drawings[status]} />
    </svg>
  );
}
