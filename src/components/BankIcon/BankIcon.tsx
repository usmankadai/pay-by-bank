import type { Bank } from "@/payments/bank";
import styles from "./BankIcon.module.scss";

type BankIconProps = { icon: Bank["icon"]; size?: "normal" | "small" };

// Hidden from screen readers, because the bank's name is always written beside it.
export function BankIcon({ icon, size = "normal" }: BankIconProps) {
  return (
    <span
      aria-hidden="true"
      className={`${styles.icon} ${size === "small" ? styles.small : ""}`}
      style={{ background: `linear-gradient(160deg, ${icon.from}, ${icon.to})` }}
    >
      <svg viewBox="0 0 48 48" className={styles.drawing}>
        <path d={icon.path} />
      </svg>
    </span>
  );
}
