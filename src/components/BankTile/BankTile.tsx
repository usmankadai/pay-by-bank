import type { ComponentProps } from "react";
import { BankIcon } from "@/components/BankIcon/BankIcon";
import type { Bank } from "@/payments/bank";
import styles from "./BankTile.module.scss";

type BankTileProps = Omit<ComponentProps<"button">, "children" | "className" | "disabled"> & {
  bank: Bank;
};

export function BankTile({ bank, type = "button", ...props }: BankTileProps) {
  return (
    <button {...props} type={type} className={styles.tile}>
      <BankIcon icon={bank.icon} />
      <span className={styles.name}>{bank.name}</span>
    </button>
  );
}
